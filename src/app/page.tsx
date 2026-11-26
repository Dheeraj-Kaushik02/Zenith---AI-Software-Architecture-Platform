'use client';

import React, { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import PromptBar from '@/components/PromptBar';
import UnifiedContextBar from '@/components/UnifiedContextBar';
import SettingsModal from '@/components/modals/SettingsModal';

// Views
import ProjectsLandingView from '@/components/views/ProjectsLandingView';
import DashboardView from '@/components/views/DashboardView';
import RequirementView from '@/components/views/RequirementView';
import ArchitectureView from '@/components/views/ArchitectureView';
import DatabaseView from '@/components/views/DatabaseView';
import ApiEndpointsView from '@/components/views/ApiEndpointsView';
import ApiPlaygroundView from '@/components/views/ApiPlaygroundView';
import CloudCostView from '@/components/views/CloudCostView';
import SecurityView from '@/components/views/SecurityView';
import DevOpsView from '@/components/views/DevOpsView';
import ExportView from '@/components/views/ExportView';
import { ProviderKey } from '@/components/views/CloudCostView';
import { DatabaseEngine } from '@/utils/databaseDomainCatalog';

// Presets & Types
import ArchitectureLoader from '@/components/modals/ArchitectureLoader';
import { generateArchitectureBlueprint } from '@/utils/architectureGenerator';
import { RESTAURANT_BLUEPRINT } from '@/data/restaurantBlueprint';
import { HOSTEL_BLUEPRINT } from '@/data/domainPresets';
import { ZenithBlueprint, ActiveTab } from '@/types/blueprint';
import { exportCompleteZipBundle, triggerConfetti } from '@/lib/exportUtils';
import { Bot, Settings, User, Sparkles, Info, Shield, Moon, Download } from 'lucide-react';

export default function Home() {
  const [prompt, setPrompt] = useState<string>('Build an e-commerce platform with Stripe payments, distributed cart, and order tracking.');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('ecommerce');
  const [blueprint, setBlueprint] = useState<ZenithBlueprint>(() =>
    generateArchitectureBlueprint('Build an e-commerce platform with Stripe payments, distributed cart, and order tracking.', 'ecommerce')
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('projects');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [activeStageIndex, setActiveStageIndex] = useState<number>(0);
  const [generationProgress, setGenerationProgress] = useState<number>(12);
  const [toastPresetName, setToastPresetName] = useState<string | null>(null);
  const [showToast, setShowToast] = useState<boolean>(false);
  const [engineUsed, setEngineUsed] = useState<'gemini-live' | 'deterministic-fallback'>('deterministic-fallback');
  const [apiKey, setApiKey] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [isDownloadingZip, setIsDownloadingZip] = useState<boolean>(false);

  // Live Synchronized Context States (Updated instantly across top bar, database, and cloud costs)
  const [selectedCloud, setSelectedCloud] = useState<ProviderKey>('aws');
  const [selectedMau, setSelectedMau] = useState<number>(850000);
  const [selectedDb, setSelectedDb] = useState<DatabaseEngine>('postgresql');

  // Context defaults helper based on prompt / preset
  const getInitialContextSettings = (p: string, preset?: string) => {
    const combined = ((preset || '') + ' ' + p).toLowerCase();
    if (/video|stream|hls/i.test(combined)) {
      return { cloud: 'gcp' as ProviderKey, mau: 1961000, db: 'mongodb' as DatabaseEngine };
    }
    if (/fintech|bank|crypto|ledger/i.test(combined)) {
      return { cloud: 'aws' as ProviderKey, mau: 850000, db: 'postgresql' as DatabaseEngine };
    }
    if (/social|feed|chat/i.test(combined)) {
      return { cloud: 'aws' as ProviderKey, mau: 4200000, db: 'redis' as DatabaseEngine };
    }
    if (/health|hipaa|ehr/i.test(combined)) {
      return { cloud: 'aws' as ProviderKey, mau: 450000, db: 'postgresql' as DatabaseEngine };
    }
    if (/ride|uber|dispatch/i.test(combined)) {
      return { cloud: 'gcp' as ProviderKey, mau: 1500000, db: 'postgresql' as DatabaseEngine };
    }
    if (/ecommerce|shop|cart/i.test(combined)) {
      return { cloud: 'aws' as ProviderKey, mau: 2500000, db: 'postgresql' as DatabaseEngine };
    }
    return { cloud: 'aws' as ProviderKey, mau: 1000000, db: 'postgresql' as DatabaseEngine };
  };

  // Modals
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Theme State ('dark' | 'light')
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const isLight = theme === 'light';

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (typeof document !== 'undefined') {
        if (next === 'light') {
          document.documentElement.classList.add('light');
          document.documentElement.classList.remove('dark');
        } else {
          document.documentElement.classList.remove('light');
          document.documentElement.classList.add('dark');
        }
      }
      return next;
    });
  };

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

  const PRESET_NAMES: Record<string, string> = {
    'ecommerce': 'Multi-Vendor E-Commerce',
    'fintech': 'High-Freq Crypto Trading',
    'ai-saas': 'AI Micro-SaaS Engine',
    'healthcare': 'HIPAA Healthcare AI',
    'social': 'Social Network',
    'ridesharing': 'Ride Sharing',
    'videostreaming': 'Video Streaming',
    'ai-agent': 'AI Agent Platform',
    'hostel-mgmt': 'Smart Campus Hub',
    'restaurant-app': 'Restaurant App'
  };

  const handleGenerate = async (promptToUse?: string, presetId?: string, isPresetMode?: boolean) => {
    const rawPrompt = promptToUse !== undefined ? promptToUse : prompt;
    const finalPrompt = rawPrompt.trim() || 'Build an AI-powered SaaS platform with real-time billing and Stripe integrations...';

    // Top 10 presets run strictly in deterministic mode; new prompts run in Gemini live mode
    const isPreset = isPresetMode !== undefined
      ? isPresetMode
      : Boolean(presetId && (presetId in PRESET_NAMES));

    const finalPreset = isPreset ? (presetId || selectedPresetId || 'ecommerce') : undefined;

    setPrompt(finalPrompt);
    if (isPreset && finalPreset) {
      setSelectedPresetId(finalPreset);
    } else {
      setSelectedPresetId(null as any);
    }

    if (!finalPrompt.trim() && !finalPreset) return;

    // For deterministic presets, pre-synchronize deterministic blueprint instantly
    if (isPreset && finalPreset) {
      const instantBlueprint = generateArchitectureBlueprint(finalPrompt, finalPreset);
      setBlueprint(instantBlueprint);
      setEngineUsed('deterministic-fallback');
    }

    const init = getInitialContextSettings(finalPrompt, finalPreset || 'ecommerce');
    setSelectedCloud(init.cloud);
    setSelectedMau(init.mau);
    setSelectedDb(init.db);

    // Determine preset title for the toast notification
    const presetLabel = finalPreset && PRESET_NAMES[finalPreset]
      ? PRESET_NAMES[finalPreset]
      : (finalPrompt.toLowerCase().includes('social') ? 'Social Network'
        : finalPrompt.toLowerCase().includes('ecommerce') || finalPrompt.toLowerCase().includes('e-commerce') ? 'E-Commerce'
          : finalPrompt.toLowerCase().includes('crypto') || finalPrompt.toLowerCase().includes('fintech') ? 'High-Freq Crypto'
            : finalPrompt.toLowerCase().includes('health') || finalPrompt.toLowerCase().includes('hipaa') ? 'Healthcare AI'
              : finalPrompt.toLowerCase().includes('ride') || finalPrompt.toLowerCase().includes('uber') ? 'Ride Sharing'
                : finalPrompt.toLowerCase().includes('video') || finalPrompt.toLowerCase().includes('stream') ? 'Video Streaming'
                  : finalPrompt.toLowerCase().includes('agent') ? 'AI Agent Platform'
                    : 'Architecture Blueprint');

    setToastPresetName(presetLabel);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 5500);

    setIsGenerating(true);
    setNotice(null);
    setActiveStageIndex(0);
    setGenerationProgress(14);

    // Progress percentage benchmarks for the 7 stages
    const stageTargets = [14, 28, 45, 60, 75, 88, 95];
    let currentStage = 0;

    const stageInterval = setInterval(() => {
      currentStage++;
      if (currentStage < 7) {
        setActiveStageIndex(currentStage);
        setGenerationProgress(stageTargets[currentStage]);
      }
    }, 380);

    // Minimum delay ensures the multi-agent telemetry screen displays cleanly
    const minVisualDelay = new Promise(resolve => setTimeout(resolve, isPreset ? 1200 : 2600));

    try {
      const [response] = await Promise.all([
        fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: finalPrompt,
            presetId: finalPreset,
            isPreset: isPreset,
          })
        }),
        minVisualDelay
      ]);

      clearInterval(stageInterval);
      setActiveStageIndex(6);
      setGenerationProgress(100);

      const data = await response.json();

      // Handle scope rejection (OUT_OF_SCOPE)
      if (data.outOfScope) {
        setNotice(data.message || 'ZENITH specializes strictly in technology and software architecture. Non-tech prompts are not answered.');
        setIsGenerating(false);
        return;
      }

      // Handle needs clarification (NEEDS_CLARIFICATION)
      if (data.needsClarification) {
        setNotice(data.message || 'Please provide more detail about the software system or technology architecture you want to build.');
        setIsGenerating(false);
        return;
      }

      if (data.success && data.blueprint) {
        setBlueprint(data.blueprint);
        setEngineUsed(data.engineUsed || (isPreset ? 'deterministic-fallback' : 'gemini-live'));
        if (data.errorNotice) {
          setNotice(data.errorNotice);
        }
      } else {
        throw new Error(data.error || 'Generation failed');
      }

      // Smooth finish before switching view
      await new Promise(r => setTimeout(r, 220));
      setActiveTab('architecture');
    } catch (err: any) {
      clearInterval(stageInterval);
      console.error('Generation error:', err);
      setNotice(err?.message || 'Could not generate blueprint. Please check your prompt and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      className={`flex h-screen overflow-hidden ${isLight ? 'light' : 'dark'}`}
      style={{ background: isLight ? '#f8fafc' : '#070a13' }}
    >
      {/* Left Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        engineUsed={engineUsed}
        onOpenSettings={() => setIsSettingsOpen(true)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar: Clean Logo on left & Demo Engine moved to extreme right */}
        <header
          className="px-6 py-3.5 flex items-center justify-between shrink-0 transition-colors"
          style={{
            background: isLight ? '#ffffff' : '#090d18',
            borderBottom: isLight ? '1px solid #e2e8f0' : '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          {/* Logo & Subtitle */}
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/30 cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #2563eb, #3b82f6)',
              }}
              onClick={() => setActiveTab('projects')}
              title="Return to Projects Landing"
            >
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  onClick={() => setActiveTab('projects')}
                  className={`text-base font-extrabold tracking-tight cursor-pointer font-sans ${isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  title="Return to Projects Landing"
                >
                  ZENITH
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/25">
                  AI Architect
                </span>
              </div>
              <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                AI Software Architecture Platform
              </p>
            </div>
          </div>

          {/* Extreme Right: Demo Engine Status Badge Only */}
          <div className="flex items-center">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition shadow-sm hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              style={{
                background: engineUsed === 'gemini-live'
                  ? (isLight ? '#ecfdf5' : 'rgba(16, 185, 129, 0.1)')
                  : (isLight ? '#eff6ff' : 'rgba(59, 130, 246, 0.1)'),
                borderColor: engineUsed === 'gemini-live'
                  ? (isLight ? '#a7f3d0' : 'rgba(16, 185, 129, 0.3)')
                  : (isLight ? '#bfdbfe' : 'rgba(59, 130, 246, 0.3)'),
                color: engineUsed === 'gemini-live'
                  ? (isLight ? '#059669' : '#34d399')
                  : (isLight ? '#2563eb' : '#93c5fd'),
              }}
              title="Click to configure AI Engine settings"
            >
              <span className={`w-2 h-2 rounded-full ${engineUsed === 'gemini-live' ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500'}`} />
              <span className="text-[11px] font-semibold">
                {engineUsed === 'gemini-live' ? 'Live Gemini AI' : 'Demo Engine — Simulated'}
              </span>
            </button>
          </div>
        </header>

        {/* Top Unified System Architecture Context Bar */}
        {activeTab !== 'projects' && !isGenerating && blueprint && (
          <div
            className="shrink-0 px-4 sm:px-6 lg:px-8 pt-2 pb-2 animate-fadeIn transition-colors"
            style={{
              background: isLight ? '#ffffff' : '#090d18',
              borderBottom: isLight ? '1px solid #e2e8f0' : '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <div className="w-full">
              <UnifiedContextBar
                blueprint={blueprint}
                prompt={prompt}
                activeTab={activeTab}
                onSelectTab={setActiveTab}
                onDownloadZip={handleDownloadZip}
                isDownloadingZip={isDownloadingZip}
                selectedCloud={selectedCloud}
                selectedMau={selectedMau}
                selectedDb={selectedDb}
                theme={theme}
              />
            </div>
          </div>
        )}

        {/* Content Viewport — Edge-to-edge fully utilizing screen space */}
        <div className="flex-1 overflow-y-auto min-h-0 flex flex-col">
          <div className="w-full px-4 sm:px-6 lg:px-8 py-3.5 space-y-4 flex-1">
            {/* Notice Alert Banner */}
            {notice && (
              <div
                className={`p-3.5 rounded-xl flex items-start justify-between gap-3 text-xs animate-fadeIn shadow-lg ${
                  notice.toLowerCase().includes('refusal') || notice.toLowerCase().includes('outside') || notice.toLowerCase().includes('strictly')
                    ? 'border border-amber-500/40 bg-amber-950/40 text-amber-200'
                    : 'border border-blue-500/30 bg-blue-950/40 text-blue-200'
                }`}
              >
                <div className="flex items-start gap-2">
                  <Info className={`w-4 h-4 shrink-0 mt-0.5 ${
                    notice.toLowerCase().includes('refusal') || notice.toLowerCase().includes('outside') || notice.toLowerCase().includes('strictly')
                      ? 'text-amber-400'
                      : 'text-blue-400'
                  }`} />
                  <span className="leading-relaxed font-medium">{notice}</span>
                </div>
                <button
                  onClick={() => setNotice(null)}
                  className="text-xs font-bold shrink-0 text-gray-400 hover:text-white transition px-2 py-0.5 rounded hover:bg-white/10"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Multi-Agent Architecture Synthesis Loader Screen matching user screenshots Image 1 & 2 */}
            {isGenerating && (
              <ArchitectureLoader
                prompt={prompt}
                activeStageIndex={activeStageIndex}
                progress={generationProgress}
                presetName={toastPresetName}
                showToast={showToast}
                onCloseToast={() => setShowToast(false)}
              />
            )}

            {/* Active View Display */}
            {!isGenerating && blueprint && (
              <div className="animate-fadeIn">
                {(activeTab === 'projects' || activeTab === 'dashboard') && (
                  <ProjectsLandingView
                    prompt={prompt}
                    onChangePrompt={setPrompt}
                    isGenerating={isGenerating}
                    onGetStarted={(promptToUse, presetId, isPreset) => {
                      const finalPrompt = (promptToUse || prompt).trim() || 'Build an e-commerce platform with Stripe payments, distributed cart, and order tracking.';
                      setPrompt(finalPrompt);
                      if (isPreset) {
                        const targetPreset = presetId || 'ecommerce';
                        setSelectedPresetId(targetPreset);
                        const instantBlueprint = generateArchitectureBlueprint(finalPrompt, targetPreset);
                        setBlueprint(instantBlueprint);
                        setEngineUsed('deterministic-fallback');
                        const init = getInitialContextSettings(finalPrompt, targetPreset);
                        setSelectedCloud(init.cloud);
                        setSelectedMau(init.mau);
                        setSelectedDb(init.db);
                        handleGenerate(finalPrompt, targetPreset, true);
                      } else {
                        // User typed a new custom prompt -> Gemini Live Mode
                        setSelectedPresetId(null as any);
                        handleGenerate(finalPrompt, undefined, false);
                      }
                    }}
                  />
                )}
                {activeTab === 'requirements' && (
                  <RequirementView data={blueprint.requirements} />
                )}
                {activeTab === 'architecture' && (
                  <ArchitectureView
                    data={blueprint.architecture}
                    projectName={blueprint.requirements.projectTitle}
                    blueprint={blueprint}
                    prompt={prompt}
                    onNavigateTab={setActiveTab}
                  />
                )}
                {activeTab === 'database' && (
                  <DatabaseView
                    data={blueprint.database}
                    prompt={prompt}
                    projectName={blueprint.requirements.projectTitle}
                    blueprint={blueprint}
                    selectedEngine={selectedDb}
                    onSelectEngine={setSelectedDb}
                  />
                )}
                {(activeTab === 'api' || activeTab === 'api-endpoints') && (
                  <ApiPlaygroundView
                    data={blueprint.api}
                    prompt={prompt}
                    projectName={blueprint.requirements.projectTitle}
                    blueprint={blueprint}
                  />
                )}
                {activeTab === 'costs' && (
                  <CloudCostView
                    data={blueprint.cloudCost}
                    prompt={prompt}
                    projectName={blueprint.requirements.projectTitle}
                    blueprint={blueprint}
                    selectedProviderKey={selectedCloud}
                    onSelectProviderKey={setSelectedCloud}
                    mau={selectedMau}
                    onSelectMau={setSelectedMau}
                    selectedDb={selectedDb}
                  />
                )}
                {activeTab === 'security' && (
                  <SecurityView
                    data={blueprint.security}
                    prompt={prompt}
                    projectName={blueprint.requirements.projectTitle}
                    blueprint={blueprint}
                  />
                )}
                {(activeTab === 'deployment' || activeTab === 'devops') && (
                  <DevOpsView
                    data={blueprint.devOps}
                    prompt={prompt}
                    projectName={blueprint.requirements.projectTitle}
                    blueprint={blueprint}
                  />
                )}
                {activeTab === 'export' && (
                  <ExportView blueprint={blueprint} />
                )}
              </div>
            )}
          </div>

          {/* Footer for Main Working Area */}
          {activeTab !== 'projects' && (
            <footer
              className="py-3 px-4 sm:px-6 lg:px-8 text-xs mt-3 shrink-0 transition-colors"
              style={{
                borderTop: isLight ? '1px solid #e2e8f0' : '1px solid rgba(255, 255, 255, 0.06)',
                color: isLight ? '#64748b' : '#6b7280',
              }}
            >
              <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  <span className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>ZENITH</span>
                  <span>— AI-Powered Software Architecture & Blueprint Platform</span>
                </div>
                <div className="flex items-center gap-3 text-[11px]">
                  <span>Enterprise Architecture Engine</span>
                  <span>•</span>
                  <span>v2.1 Production</span>
                </div>
              </div>
            </footer>
          )}
        </div>
      </div>

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={setApiKey}
      />
    </div>
  );
}
