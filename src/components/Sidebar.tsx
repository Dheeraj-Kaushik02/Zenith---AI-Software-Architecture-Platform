'use client';

import React from 'react';
import { ActiveTab } from '@/types/blueprint';
import {
  Sparkles,
  Home as HomeIcon,
  Layers,
  Database,
  ListTree,
  Code2,
  Cloud,
  Server,
  FileText,
  ChevronLeft,
  ChevronRight,
  User,
  Moon,
  Sun,
  Bot,
  Shield
} from 'lucide-react';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  engineUsed: 'gemini-live' | 'deterministic-fallback';
  onOpenSettings: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

interface NavItem {
  id: ActiveTab;
  label: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'projects', label: 'Home', icon: HomeIcon },
  { id: 'architecture', label: 'Architecture', icon: Layers },
  { id: 'database', label: 'Database', icon: Database },
  { id: 'api', label: 'API Playground', icon: Code2 },
  { id: 'costs', label: 'Cloud Costs', icon: Cloud },
  { id: 'security', label: 'Security & Compliance', icon: Shield },
  { id: 'deployment', label: 'DevOps', icon: Server },
  { id: 'export', label: 'Documents', icon: FileText },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  engineUsed,
  onOpenSettings,
  collapsed,
  onToggleCollapse,
  theme = 'dark',
  onToggleTheme,
}: SidebarProps) {
  const isLive = engineUsed === 'gemini-live';
  const isLight = theme === 'light';

  return (
    <aside
      className="flex flex-col h-screen sticky top-0 z-40 transition-all duration-300 shrink-0 select-none"
      style={{
        width: collapsed ? '68px' : '230px',
        background: isLight ? '#ffffff' : '#090d16',
        borderRight: isLight ? '1px solid #e2e8f0' : '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      {/* Brand Header */}
      <div
        className="flex items-center gap-3 px-4 h-16 shrink-0"
        style={{ borderBottom: isLight ? '1px solid #f1f5f9' : '1px solid rgba(255, 255, 255, 0.06)' }}
      >
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/30"
          style={{
            background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
          }}
        >
          <Bot className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="flex flex-col min-w-0">
            <span className={`font-extrabold text-sm tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
              AI Architect
            </span>
            <span className={`text-[10px] truncate ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
              ZENITH Platform
            </span>
          </div>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 rounded-xl transition-all duration-150 group relative ${collapsed ? 'justify-center px-0 py-2.5' : 'px-3.5 py-2.5'
                }`}
              style={{
                background: isActive
                  ? 'linear-gradient(135deg, #2563eb, #4f46e5)'
                  : 'transparent',
                color: isActive ? '#ffffff' : (isLight ? '#475569' : '#9ca3af'),
                boxShadow: isActive ? '0 4px 14px rgba(37, 99, 235, 0.35)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = isLight ? '#f1f5f9' : 'rgba(255, 255, 255, 0.04)';
                  e.currentTarget.style.color = isLight ? '#0f172a' : '#ffffff';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = isLight ? '#475569' : '#9ca3af';
                }
              }}
            >
              <Icon
                className="w-4 h-4 shrink-0 transition-transform group-hover:scale-105"
                style={{
                  color: isActive ? '#ffffff' : (isLight ? '#64748b' : '#9ca3af'),
                }}
              />

              {!collapsed && (
                <span className="text-xs font-semibold truncate flex-1 text-left">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div
        className="shrink-0 p-3 space-y-2"
        style={{ borderTop: isLight ? '1px solid #f1f5f9' : '1px solid rgba(255, 255, 255, 0.06)' }}
      >
        {/* Dark / Light Mode toggle */}
        <button
          onClick={onToggleTheme}
          title={collapsed ? (isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode') : undefined}
          className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs transition cursor-pointer select-none ${collapsed ? 'justify-center px-0' : ''
            } ${isLight
              ? 'text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 shadow-sm'
              : 'text-gray-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-white/5'
            }`}
        >
          {isLight ? (
            <>
              <Moon className="w-4 h-4 shrink-0 text-blue-600" />
              {!collapsed && <span className="text-xs font-semibold">Dark Mode</span>}
            </>
          ) : (
            <>
              <Sun className="w-4 h-4 shrink-0 text-amber-400" />
              {!collapsed && <span className="text-xs font-semibold">Light Mode</span>}
            </>
          )}
        </button>

        {/* User Profile Card */}
        <div
          className={`flex items-center gap-3 rounded-xl p-2 transition cursor-pointer ${collapsed ? 'justify-center p-1' : ''
            } ${isLight
              ? 'bg-slate-50 border border-slate-200 hover:bg-slate-100'
              : 'bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.05]'
            }`}
          onClick={onOpenSettings}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-xs shadow-sm"
            style={{
              background: isLight
                ? 'linear-gradient(135deg, #2563eb, #0ea5e9)'
                : 'linear-gradient(135deg, #6366f1, #a855f7)',
            }}
          >
            A
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0 flex-1">
              <span className={`text-xs font-bold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                System Architect
              </span>
              <span className={`text-[10px] truncate ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                architect@zenith.ai
              </span>
            </div>
          )}
          {!collapsed && (
            <ChevronRight className={`w-3.5 h-3.5 ${isLight ? 'text-slate-400' : 'text-gray-500'}`} />
          )}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={onToggleCollapse}
          className={`w-full flex items-center justify-center py-1 transition text-[10px] ${isLight ? 'text-slate-400 hover:text-slate-700' : 'text-gray-500 hover:text-gray-300'
            }`}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
}
