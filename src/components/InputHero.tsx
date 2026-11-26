'use client';

import React, { useState } from 'react';
import { DOMAIN_PRESETS_META, DomainPresetMeta } from '@/data/domainPresets';
import { Sparkles, ArrowRight, RefreshCw, Lightbulb, Compass, CheckCircle } from 'lucide-react';

interface InputHeroProps {
  prompt: string;
  onChangePrompt: (newPrompt: string) => void;
  onGenerate: (promptToUse?: string, presetId?: string, isPreset?: boolean) => void;
  isGenerating: boolean;
  selectedPresetId?: string;
}

export default function InputHero({
  prompt,
  onChangePrompt,
  onGenerate,
  isGenerating,
  selectedPresetId
}: InputHeroProps) {
  const [activeVertical, setActiveVertical] = useState<string>(selectedPresetId || 'hostel-mgmt');

  const handleSelectPreset = (preset: DomainPresetMeta) => {
    setActiveVertical(preset.id);
    onChangePrompt(preset.prompt);
  };

  const handleQuickGeneratePreset = (preset: DomainPresetMeta) => {
    setActiveVertical(preset.id);
    onChangePrompt(preset.prompt);
    onGenerate(preset.prompt, preset.id, true);
  };

  return (
    <section className="space-y-6 pt-2 pb-6">
      {/* Input Box Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden transition-all">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Lightbulb className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Enter Software Concept or Select Domain Preset
              </h1>
              <p className="text-xs text-slate-500">
                ZENITH transforms natural-language ideas into connected, 7-layer engineering blueprints
              </p>
            </div>
          </div>

          {prompt && (
            <button
              onClick={() => onChangePrompt('')}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
            >
              Clear input
            </button>
          )}
        </div>

        {/* Textarea */}
        <div className="relative">
          <textarea
            rows={4}
            value={prompt}
            onChange={(e) => onChangePrompt(e.target.value)}
            placeholder="e.g. Build a Smart University Hostel Management System with student registration, room allocation, visitor approval, complaint management, mess menu, fee payment, biometric attendance integration, emergency SOS, and notifications..."
            className="w-full p-4 text-sm bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition shadow-inner leading-relaxed resize-y min-h-[110px]"
          />
          <div className="absolute right-3 bottom-3 text-[11px] font-mono text-slate-400 pointer-events-none">
            {prompt.length} chars
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-2 text-xs text-slate-500 w-full sm:w-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
            <span>Synchronized: Requirements • Architecture • DB • APIs • Costs • Security • DevOps</span>
          </div>

          <button
            onClick={() => onGenerate(prompt, prompt.trim() ? undefined : activeVertical, !prompt.trim())}
            disabled={isGenerating || (!prompt.trim() && !activeVertical)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition shadow-lg shadow-indigo-600/30 transform hover:-translate-y-0.5 active:translate-y-0 shrink-0"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Synthesizing Blueprint...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Complete Blueprint</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Quick Start Domain Presets (From Research Paper Section IV-B) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Quick Start Domain Verticals (Enterprise Architecture Presets)
            </span>
          </div>
          <span className="text-[11px] text-slate-400">Click to load and generate instantly</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {DOMAIN_PRESETS_META.map((preset) => {
            const isCurrent = activeVertical === preset.id;
            return (
              <div
                key={preset.id}
                onClick={() => handleSelectPreset(preset)}
                className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between group ${
                  isCurrent
                    ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-600 shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-700 hover:shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {preset.category}
                    </span>
                    <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                      {preset.badge}
                    </span>
                  </div>
                  <h3 className="font-bold text-xs text-slate-900 dark:text-white mb-1 group-hover:text-indigo-600 transition">
                    {preset.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {preset.description}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="text-indigo-600 dark:text-indigo-400 font-medium group-hover:underline">
                    Load Concept
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleQuickGeneratePreset(preset);
                    }}
                    className="px-2 py-0.5 rounded bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
                  >
                    1-Click Run
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
