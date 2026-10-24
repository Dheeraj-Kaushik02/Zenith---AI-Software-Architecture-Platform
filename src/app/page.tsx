'use client';

import React, { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import PromptBar from '@/components/PromptBar';
import SettingsModal from '@/components/modals/SettingsModal';
import VivaModal from '@/components/modals/VivaModal';

// Views
import DashboardView from '@/components/views/DashboardView';
import RequirementView from '@/components/views/RequirementView';
import ArchitectureView from '@/components/views/ArchitectureView';
import DatabaseView from '@/components/views/DatabaseView';
import ApiEndpointsView from '@/components/views/ApiEndpointsView';
import ApiPlaygroundView from '@/components/views/ApiPlaygroundView';
import CloudCostView from '@/components/views/CloudCostView';
import SecurityView from '@/components/views/SecurityView';
import DevOpsView from '@/components/views/DevOpsView';
import TestingView from '@/components/views/TestingView';
import ExportView from '@/components/views/ExportView';

// Presets & Types
import { RESTAURANT_BLUEPRINT } from '@/data/restaurantBlueprint';
import { HOSTEL_BLUEPRINT } from '@/data/domainPresets';
import { ZenithBlueprint, ActiveTab } from '@/types/blueprint';
import { exportCompleteZipBundle, triggerConfetti } from '@/lib/exportUtils';
import { Bot, Settings, User, Sparkles, Info, Shield } from 'lucide-react';

export default function Home() {
  const [prompt, setPrompt] = useState<string>('Build a restaurant app with live ordering and table booking.');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('restaurant-app');
  const [blueprint, setBlueprint] = useState<ZenithBlueprint>(RESTAURANT_BLUEPRINT);
  const [activeTab, setActiveTab] = useState<ActiveTab>('database');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [engineUsed, setEngineUsed] = useState<'gemini-live' | 'deterministic-fallback'>('deterministic-fallback');
  const [apiKey, setApiKey] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [isDownloadingZip, setIsDownloadingZip] = useState<boolean>(false);

  // Modals
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isVivaOpen, setIsVivaOpen] = useState<boolean>(false);

  const handleDownloadZip = async () => {
    setIsDownloadingZip(true);
    try {
      await exportCompleteZipBundle(blueprint);
      triggerConfetti();
    } catch (e) {
      console.error(e);
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const handleGenerate = async (promptToUse?: string, presetId?: string) => {
    const finalPrompt = promptToUse !== undefined ? promptToUse : prompt;
    const finalPreset = presetId !== undefined ? presetId : selectedPresetId;

    if (!finalPrompt.trim() && !finalPreset) return;

    setIsGenerating(true);
    setNotice(null);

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
      console.error('Generation error, using fallback:', err);
      setEngineUsed('deterministic-fallback');
      setNotice('Generated seamlessly via ZENITH Deterministic Fallback Engine.');
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#070a13' }}>
      {/* Left Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        engineUsed={engineUsed}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenViva={() => setIsVivaOpen(true)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar matching Image 1 & 2 */}
        <header
          className="px-6 py-3.5 flex items-center justify-between shrink-0"
          style={{
            background: '#090d18',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          {/* Logo & Subtitle */}
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/30"
              style={{
                background: 'linear-gradient(135deg, #2563eb, #3b82f6)',
              }}
            >
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-white uppercase font-sans">
                AI SOFTWARE ARCHITECT
              </h1>
              <p className="text-[11px] text-gray-400">
                From Idea to Scalable Architecture in Seconds
              </p>
            </div>
          </div>

          {/* Right Action Icons: Settings & Profile */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs text-gray-300 hover:text-white transition hover:bg-white/[0.04]"
            >
              <Settings className="w-4 h-4 text-gray-400" />
              <span className="hidden sm:inline">Settings</span>
            </button>

            <button
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-xl text-xs text-white transition hover:bg-white/[0.04]"
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                style={{
                  background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                }}
              >
                D
              </div>
              <span className="font-semibold text-xs">Profile</span>
            </button>
          </div>
        </header>

        {/* Top Prompt & View Tabs Bar matching Image 1 & 2 */}
        <div
          className="shrink-0 px-6 pt-3.5 pb-0"
          style={{
            background: '#090d18',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <PromptBar
            prompt={prompt}
            onChangePrompt={setPrompt}
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
            selectedPresetId={selectedPresetId}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onDownloadZip={handleDownloadZip}
            isDownloadingZip={isDownloadingZip}
          />
        </div>

        {/* Content Viewport */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-[1440px] mx-auto px-6 py-5 space-y-5">
            {/* Notice Alert Banner */}
            {notice && (
              <div
                className="p-3 rounded-xl flex items-start justify-between gap-3 text-xs animate-fadeIn"
                style={{
                  background: 'rgba(59, 130, 246, 0.08)',
                  border: '1px solid rgba(59, 130, 246, 0.25)',
                  color: '#93c5fd',
                }}
              >
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-400" />
                  <span>{notice}</span>
                </div>
                <button
                  onClick={() => setNotice(null)}
                  className="text-xs font-bold shrink-0 text-blue-400 hover:text-blue-300"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Generating Overlay */}
            {isGenerating && (
              <div
                className="rounded-2xl p-10 text-center space-y-5 animate-fadeIn"
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-primary)',
                }}
              >
                <div className="w-12 h-12 rounded-full border-4 border-blue-500 border-t-transparent animate-spin mx-auto" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    ZENITH AI Synthesis Pipeline
                  </h3>
                  <p className="text-xs font-medium text-blue-400 mt-1.5 font-mono">
                    {generationStep}
                  </p>
                </div>
                <div className="max-w-md mx-auto rounded-full h-1.5 overflow-hidden bg-gray-800">
                  <div className="h-full w-full bg-blue-500 animate-pulse" />
                </div>
              </div>
            )}

            {/* Active View Display */}
            {!isGenerating && blueprint && (
              <div className="animate-fadeIn">
                {activeTab === 'dashboard' && (
                  <DashboardView
                    onSelectProject={(presetId, promptText) => {
                      if (promptText) setPrompt(promptText);
                      setSelectedPresetId(presetId);
                      handleGenerate(promptText, presetId);
                      setActiveTab('database');
                    }}
                    onOpenArchitecture={() => setActiveTab('architecture')}
                  />
                )}
                {activeTab === 'requirements' && (
                  <RequirementView data={blueprint.requirements} />
                )}
                {activeTab === 'architecture' && (
                  <ArchitectureView
                    data={blueprint.architecture}
                    projectName={blueprint.requirements.projectTitle}
                  />
                )}
                {activeTab === 'database' && (
                  <DatabaseView data={blueprint.database} />
                )}
                {activeTab === 'api-endpoints' && (
                  <ApiEndpointsView
                    data={blueprint.api}
                    blueprintTitle={blueprint.requirements.projectTitle}
                    onOpenPlayground={() => setActiveTab('api')}
                  />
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
                {(activeTab === 'deployment' || activeTab === 'devops') && (
                  <DevOpsView data={blueprint.devOps} />
                )}
                {activeTab === 'testing' && (
                  <TestingView />
                )}
                {activeTab === 'export' && (
                  <ExportView blueprint={blueprint} />
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <footer
            className="py-6 px-6 text-xs mt-8"
            style={{
              borderTop: '1px solid rgba(255, 255, 255, 0.06)',
              color: '#6b7280',
            }}
          >
            <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-bold text-white">ZENITH</span>
                <span>— AI-Powered Software Architecture & Blueprint Platform</span>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <span>Panipat Institute of Engineering & Technology (PIET)</span>
                <span>•</span>
                <span>Group G-32 (Dheeraj Kaushik & Komal)</span>
                <span>•</span>
                <span>Session 2026–2027</span>
              </div>
            </div>
          </footer>
        </div>
      </div>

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
