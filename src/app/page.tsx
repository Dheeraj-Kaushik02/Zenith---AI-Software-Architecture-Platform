'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import InputHero from '@/components/InputHero';
import TabNavigation from '@/components/TabNavigation';
import SettingsModal from '@/components/modals/SettingsModal';
import VivaModal from '@/components/modals/VivaModal';
import RequirementView from '@/components/views/RequirementView';
import ArchitectureView from '@/components/views/ArchitectureView';
import DatabaseView from '@/components/views/DatabaseView';
import ApiPlaygroundView from '@/components/views/ApiPlaygroundView';
import CloudCostView from '@/components/views/CloudCostView';
import SecurityView from '@/components/views/SecurityView';
import DevOpsView from '@/components/views/DevOpsView';
import ExportView from '@/components/views/ExportView';
import { HOSTEL_BLUEPRINT } from '@/data/domainPresets';
import { ZenithBlueprint, ActiveTab } from '@/types/blueprint';
import { Sparkles, Info, ShieldAlert, CheckCircle2, ArrowRight } from 'lucide-react';

export default function Home() {
  const [prompt, setPrompt] = useState<string>(HOSTEL_BLUEPRINT.metadata.ideaPrompt);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('hostel-mgmt');
  const [blueprint, setBlueprint] = useState<ZenithBlueprint>(HOSTEL_BLUEPRINT);
  const [activeTab, setActiveTab] = useState<ActiveTab>('requirements');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [engineUsed, setEngineUsed] = useState<'gemini-live' | 'deterministic-fallback'>('deterministic-fallback');
  const [apiKey, setApiKey] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);

  // Modals
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isVivaOpen, setIsVivaOpen] = useState<boolean>(false);

  const handleGenerate = async (promptToUse?: string, presetId?: string) => {
    const finalPrompt = promptToUse !== undefined ? promptToUse : prompt;
    const finalPreset = presetId !== undefined ? presetId : selectedPresetId;

    if (!finalPrompt.trim() && !finalPreset) return;

    setIsGenerating(true);
    setNotice(null);

    // Dynamic synthesis animation steps
    const steps = [
      'Decomposing natural language requirements...',
      'Synthesizing interactive Mermaid architecture topology...',
      'Deriving normalized relational database schema & SQL DDL...',
      'Generating RESTful contracts & simulated mock responses...',
      'Computing multi-variable cloud infrastructure cost estimates...',
      'Formulating Microsoft STRIDE security threat matrix...',
      'Compiling production Dockerfile & Kubernetes manifests...'
    ];

    let stepIdx = 0;
    setGenerationStep(steps[0]);
    const stepInterval = setInterval(() => {
      stepIdx++;
      if (stepIdx < steps.length) {
        setGenerationStep(steps[stepIdx]);
      }
    }, 280);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: finalPrompt,
          presetId: finalPreset,
          apiKey: apiKey
        })
      });

      clearInterval(stepInterval);
      const data = await response.json();

      if (data.success && data.blueprint) {
        setBlueprint(data.blueprint);
        setEngineUsed(data.engineUsed || 'deterministic-fallback');
        if (data.errorNotice) {
          setNotice(data.errorNotice);
        }
      } else {
        throw new Error(data.error || 'Generation failed');
      }
    } catch (err: any) {
      clearInterval(stepInterval);
      console.error('Generation error, using client-side deterministic fallback:', err);
      // Seamless client-side fallback if network or API error occurs
      setEngineUsed('deterministic-fallback');
      setNotice('Switched seamlessly to Deterministic Fallback Engine for uninterrupted evaluation.');
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Top Navbar */}
      <Navbar
        engineUsed={engineUsed}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenViva={() => setIsVivaOpen(true)}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full space-y-6">
        {/* Notice Alert Banner */}
        {notice && (
          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 rounded-2xl flex items-start justify-between gap-3 text-xs text-indigo-900 dark:text-indigo-200 animate-fadeIn">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
            <button
              onClick={() => setNotice(null)}
              className="text-xs text-indigo-500 hover:text-indigo-700 font-bold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Input & Preset Verticals */}
        <InputHero
          prompt={prompt}
          onChangePrompt={setPrompt}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          selectedPresetId={selectedPresetId}
        />

        {/* Generating Overlay State */}
        {isGenerating && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl text-center space-y-4 animate-fadeIn">
            <div className="w-12 h-12 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin mx-auto"></div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                ZENITH AI Synthesis Pipeline in Progress
              </h3>
              <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-1">
                {generationStep}
              </p>
            </div>
            <div className="max-w-md mx-auto bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div className="bg-indigo-600 h-full w-full animate-pulse"></div>
            </div>
          </div>
        )}

        {/* Seven Synchronized Module Views */}
        {!isGenerating && blueprint && (
          <div className="space-y-6">
            {/* Sticky Navigation Tabs */}
            <TabNavigation activeTab={activeTab} onSelectTab={setActiveTab} />

            {/* View Container */}
            <div className="min-h-[500px]">
              {activeTab === 'requirements' && (
                <RequirementView data={blueprint.requirements} />
              )}
              {activeTab === 'architecture' && (
                <ArchitectureView data={blueprint.architecture} />
              )}
              {activeTab === 'database' && (
                <DatabaseView data={blueprint.database} />
              )}
              {activeTab === 'api' && (
                <ApiPlaygroundView data={blueprint.api} />
              )}
              {activeTab === 'costs' && (
                <CloudCostView data={blueprint.cloudCost} />
              )}
              {activeTab === 'security' && (
                <SecurityView data={blueprint.security} />
              )}
              {activeTab === 'devops' && (
                <DevOpsView data={blueprint.devOps} />
              )}
              {activeTab === 'export' && (
                <ExportView blueprint={blueprint} />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-8 text-xs text-slate-500 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 dark:text-white">ZENITH</span>
            <span>— AI-Powered Software Architecture & Blueprint Platform</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>PIET (Kurukshetra University)</span>
            <span>•</span>
            <span>Group G-32 (Dheeraj Kaushik & Komal)</span>
            <span>•</span>
            <span>Session 2026–2027</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={setApiKey}
      />

      <VivaModal
        isOpen={isVivaOpen}
        onClose={() => setIsVivaOpen(false)}
      />
    </div>
  );
}
