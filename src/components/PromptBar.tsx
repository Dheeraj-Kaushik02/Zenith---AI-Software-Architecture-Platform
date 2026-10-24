'use client';

import React, { useState } from 'react';
import { DOMAIN_PRESETS_META, DomainPresetMeta } from '@/data/domainPresets';
import { ActiveTab } from '@/types/blueprint';
import {
  Sparkles,
  Download,
  ChevronDown,
  Layers,
  Database,
  Code2,
  DollarSign,
  Compass,
  Zap,
  Server,
  CheckSquare,
  FileText
} from 'lucide-react';

interface PromptBarProps {
  prompt: string;
  onChangePrompt: (newPrompt: string) => void;
  onGenerate: (promptToUse?: string, presetId?: string) => void;
  isGenerating: boolean;
  selectedPresetId?: string;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onDownloadZip: () => void;
  isDownloadingZip?: boolean;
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
  isDownloadingZip
}: PromptBarProps) {
  const [activeVertical, setActiveVertical] = useState<string>(selectedPresetId || 'restaurant-app');
  const [showPresets, setShowPresets] = useState<boolean>(false);

  const handleSelectPreset = (preset: DomainPresetMeta) => {
    setActiveVertical(preset.id);
    onChangePrompt(preset.prompt);
    setShowPresets(false);
    onGenerate(preset.prompt, preset.id);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onGenerate(prompt, activeVertical);
    }
  };

  const topTabs: { id: ActiveTab; label: string; icon: React.ElementType }[] = [
    { id: 'architecture', label: 'Architecture', icon: Layers },
    { id: 'database', label: 'DATABASE', icon: Database },
    { id: 'api-endpoints', label: '</> API Endpoints', icon: Code2 },
    { id: 'costs', label: 'Cloud Costs', icon: DollarSign },
    { id: 'api', label: 'API Playground', icon: Code2 },
    { id: 'deployment', label: 'Deployment', icon: Server },
    { id: 'testing', label: 'Testing', icon: CheckSquare },
    { id: 'export', label: 'Documents', icon: FileText }
  ];

  return (
    <div className="space-y-4">
      {/* Prompt Bar Row matching Image 1 & 2 */}
      <div className="flex flex-col md:flex-row items-center gap-3">
        {/* Label */}
        <span className="text-sm font-semibold text-gray-300 shrink-0">
          Prompt:
        </span>

        {/* Input Pill Container */}
        <div
          className="flex-1 w-full flex items-center rounded-xl px-3.5 py-1.5 transition-all focus-within:border-blue-500"
          style={{
            background: 'var(--bg-input)',
            border: '1px solid var(--border-primary)',
          }}
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => onChangePrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. Build a restaurant app with live ordering and table booking."
            className="w-full bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none"
          />

          <div className="flex items-center gap-2 ml-2 shrink-0">
            {/* Presets dropdown toggle */}
            <button
              onClick={() => setShowPresets(!showPresets)}
              className="text-[11px] text-gray-400 hover:text-white flex items-center gap-1 transition"
            >
              <Compass className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">Presets</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${showPresets ? 'rotate-180' : ''}`} />
            </button>

            {/* Generate Arrow Button */}
            <button
              onClick={() => onGenerate(prompt, activeVertical)}
              disabled={isGenerating || !prompt.trim()}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition flex items-center gap-1 shrink-0"
              style={{
                background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
              }}
            >
              {isGenerating ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">{isGenerating ? 'Synthesizing...' : 'Generate'}</span>
            </button>
          </div>
        </div>

        {/* Blue Download Full Project .ZIP Button matching Image 1 & 2 */}
        <button
          onClick={onDownloadZip}
          disabled={isDownloadingZip}
          className="w-full md:w-auto px-5 py-2.5 rounded-xl text-xs font-bold text-white transition-all flex items-center justify-center gap-2 shrink-0 shadow-lg shadow-blue-600/30 hover:brightness-110 active:scale-[0.98]"
          style={{
            background: 'linear-gradient(135deg, #2563eb, #3b82f6)',
          }}
        >
          {isDownloadingZip ? (
            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>{isDownloadingZip ? 'Archiving...' : 'Download Full Project .ZIP'}</span>
        </button>
      </div>

      {/* Domain Presets Dropdown Drawer */}
      {showPresets && (
        <div
          className="rounded-2xl p-4 animate-fadeIn space-y-3"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-primary)',
            boxShadow: 'var(--shadow-elevated)',
          }}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-gray-300 uppercase tracking-wider">
              Choose Domain Vertical Preset
            </span>
            <span className="text-gray-500 font-mono text-[10px]">
              Instant Full Specification
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {DOMAIN_PRESETS_META.map((p) => {
              const isSelected = activeVertical === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelectPreset(p)}
                  className="rounded-xl p-3 text-left transition-all flex flex-col justify-between"
                  style={{
                    background: isSelected ? 'rgba(59, 130, 246, 0.15)' : 'var(--bg-input)',
                    border: `1px solid ${isSelected ? '#3b82f6' : 'var(--border-primary)'}`,
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-gray-400 font-mono uppercase">
                        {p.category}
                      </span>
                      {isSelected && <Zap className="w-3 h-3 text-emerald-400" />}
                    </div>
                    <div className="font-semibold text-xs text-white">
                      {p.name}
                    </div>
                    <div className="text-[10px] text-gray-400 mt-1 line-clamp-2">
                      {p.description}
                    </div>
                  </div>
                  <div className="mt-2 text-[10px] font-bold text-blue-400">
                    {p.badge}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Top View Tabs Row matching Image 1 & 2 */}
      <div
        className="flex items-center gap-1 overflow-x-auto pb-1"
        style={{ borderBottom: '1px solid var(--border-primary)' }}
      >
        {topTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all whitespace-nowrap border-b-2 ${
                isActive
                  ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
                  : 'border-transparent text-gray-400 hover:text-gray-200 hover:bg-white/[0.02]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>
                {tab.label} {isActive && '(Active)'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
