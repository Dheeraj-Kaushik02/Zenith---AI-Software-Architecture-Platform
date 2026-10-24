'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Layers,
  Database,
  Code2,
  FolderKanban,
  FileText,
  BookOpen,
  ArrowRight,
  Clock,
  ChevronRight,
  PlusCircle,
  UploadCloud,
  CheckCircle2
} from 'lucide-react';
import { DOMAIN_PRESETS_META } from '@/data/domainPresets';

interface DashboardViewProps {
  onSelectProject: (presetId: string, promptText?: string) => void;
  onOpenArchitecture: () => void;
}

export default function DashboardView({ onSelectProject, onOpenArchitecture }: DashboardViewProps) {
  const [ideaInput, setIdeaInput] = useState<string>('Build a restaurant app with live ordering and table booking.');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  const stats = [
    { label: 'Projects', count: '12', icon: FolderKanban, color: '#3b82f6' },
    { label: 'Architectures Generated', count: '48', icon: Layers, color: '#8b5cf6' },
    { label: 'DB Schemas', count: '32', icon: Database, color: '#10b981' },
    { label: 'APIs Generated', count: '156', icon: Code2, color: '#f59e0b' }
  ];

  const recentProjects = [
    {
      id: 'restaurant-app',
      name: 'Restaurant App',
      subtitle: 'Live Ordering & Table Booking',
      tags: ['Next.js', 'PostgreSQL', 'Redis'],
      time: '2 mins ago'
    },
    {
      id: 'ecommerce',
      name: 'E-Commerce Platform',
      subtitle: 'Multi-Vendor Marketplace',
      tags: ['Node.js', 'PostgreSQL'],
      time: '1 hour ago'
    },
    {
      id: 'hostel-mgmt',
      name: 'Smart Hostel Management',
      subtitle: 'PIET Campus Automation',
      tags: ['Next.js', 'PostgreSQL', 'IoT'],
      time: '3 hours ago'
    }
  ];

  const quickActions = [
    { label: 'New Project', icon: PlusCircle, action: () => onSelectProject('restaurant-app') },
    { label: 'Import Document', icon: UploadCloud, action: () => {} },
    { label: 'Tutorials', icon: BookOpen, action: () => {} },
    { label: 'Documentation', icon: FileText, action: () => onOpenArchitecture() }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaInput.trim()) return;
    onSelectProject('restaurant-app', ideaInput);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Welcome & Active Project Row matching Box 1 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">
            Welcome back, Dheeraj 👋
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Ready to architect something amazing today?
          </p>
        </div>

        {/* Active Project Widget */}
        <div
          className="rounded-xl p-3 flex items-center justify-between gap-4 max-w-sm"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-primary)',
          }}
        >
          <div>
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
              Active Project
            </div>
            <div className="text-xs font-bold text-white">
              Restaurant App
            </div>
            <div className="text-[10px] text-gray-400">
              Live Ordering & Table Booking • Last updated 2 mins ago
            </div>
          </div>

          <button
            onClick={onOpenArchitecture}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition shrink-0"
            style={{
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
            }}
          >
            View Project
          </button>
        </div>
      </div>

      {/* Hero Idea Prompt Card matching Box 1 */}
      <div
        className="rounded-2xl p-6 space-y-4"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div>
          <h3 className="text-sm font-bold text-white">
            Describe your software idea...
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Natural language prompt synthesized into complete 7-layer architecture blueprint
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div
            className="flex items-center rounded-xl p-1.5 transition-all focus-within:ring-2 focus-within:ring-blue-500/50"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-primary)',
            }}
          >
            <input
              type="text"
              value={ideaInput}
              onChange={(e) => setIdeaInput(e.target.value)}
              placeholder="e.g. Build a restaurant app with live ordering and table booking."
              className="w-full px-3 py-2 bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white transition shrink-0 flex items-center gap-1.5 shadow-lg shadow-blue-600/25"
              style={{
                background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate Architecture</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-gray-400 hover:text-white transition flex items-center gap-1 text-[11px]"
            >
              <span>⚙ Advanced Options</span>
              <ChevronRight className={`w-3 h-3 transform transition-transform ${showAdvanced ? 'rotate-90' : ''}`} />
            </button>

            <span className="text-[11px] text-gray-500 font-mono">
              Engine: <strong className="text-blue-400">Gemini Live / Fallback Hybrid</strong>
            </span>
          </div>

          {/* Preset Chips Accordion */}
          {showAdvanced && (
            <div className="pt-2 flex flex-wrap gap-2 animate-fadeIn">
              {DOMAIN_PRESETS_META.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setIdeaInput(p.prompt);
                    onSelectProject(p.id, p.prompt);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium transition"
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-primary)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </form>
      </div>

      {/* 4 Stat Counters matching Box 1 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="rounded-xl p-4 flex items-center gap-4 transition hover:border-gray-700"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-primary)',
              }}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  background: `${s.color}15`,
                  border: `1px solid ${s.color}30`,
                }}
              >
                <Icon className="w-5 h-5" style={{ color: s.color }} />
              </div>
              <div>
                <span className="text-2xl font-extrabold text-white font-mono block">
                  {s.count}
                </span>
                <span className="text-[11px] font-semibold text-gray-400">
                  {s.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom 2-Column: Recent Projects & Quick Actions matching Box 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Projects (8 cols) */}
        <div
          className="lg:col-span-8 rounded-2xl p-5 space-y-4"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-primary)',
          }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold tracking-wider uppercase text-gray-300">
              RECENT PROJECTS
            </h3>
            <span className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer">
              View all
            </span>
          </div>

          <div className="space-y-2">
            {recentProjects.map((p) => (
              <div
                key={p.name}
                onClick={() => onSelectProject(p.id)}
                className="rounded-xl p-3 flex items-center justify-between text-xs transition cursor-pointer hover:bg-white/[0.02]"
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-primary)',
                }}
              >
                <div>
                  <div className="font-semibold text-white">{p.name}</div>
                  <div className="flex items-center gap-2 mt-1">
                    {p.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded text-[10px] font-mono text-gray-400"
                        style={{
                          background: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid var(--border-primary)',
                        }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 text-gray-400 text-[11px]">
                  <span>{p.time}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions (4 cols) */}
        <div
          className="lg:col-span-4 rounded-2xl p-5 space-y-4"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-primary)',
          }}
        >
          <h3 className="text-xs font-bold tracking-wider uppercase text-gray-300">
            QUICK ACTIONS
          </h3>

          <div className="space-y-2">
            {quickActions.map((qa) => {
              const Icon = qa.icon;
              return (
                <button
                  key={qa.label}
                  onClick={qa.action}
                  className="w-full rounded-xl p-3 flex items-center gap-3 text-xs text-left transition hover:bg-white/[0.02] text-gray-300 hover:text-white"
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-primary)',
                  }}
                >
                  <Icon className="w-4 h-4 text-blue-400" />
                  <span className="font-medium">{qa.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
