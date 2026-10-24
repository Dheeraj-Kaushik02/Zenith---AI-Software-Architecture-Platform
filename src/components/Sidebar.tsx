'use client';

import React from 'react';
import { ActiveTab } from '@/types/blueprint';
import {
  Sparkles,
  LayoutDashboard,
  FolderKanban,
  Layers,
  Database,
  ListTree,
  Code2,
  Cloud,
  Server,
  CheckSquare,
  FileText,
  Settings,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  User,
  Moon,
  Bot
} from 'lucide-react';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  engineUsed: 'gemini-live' | 'deterministic-fallback';
  onOpenSettings: () => void;
  onOpenViva: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

interface NavItem {
  id: ActiveTab;
  label: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'requirements', label: 'Projects', icon: FolderKanban },
  { id: 'architecture', label: 'Architecture', icon: Layers },
  { id: 'database', label: 'Database', icon: Database },
  { id: 'api-endpoints', label: 'API Endpoints', icon: ListTree },
  { id: 'api', label: 'API Playground', icon: Code2 },
  { id: 'costs', label: 'Cloud Costs', icon: Cloud },
  { id: 'deployment', label: 'Deployment', icon: Server },
  { id: 'testing', label: 'Testing', icon: CheckSquare },
  { id: 'export', label: 'Documents', icon: FileText },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  engineUsed,
  onOpenSettings,
  onOpenViva,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const isLive = engineUsed === 'gemini-live';

  return (
    <aside
      className="flex flex-col h-screen sticky top-0 z-40 transition-all duration-300 shrink-0 select-none"
      style={{
        width: collapsed ? '68px' : '230px',
        background: '#090d16',
        borderRight: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      {/* Brand Header matching Image 3 & 4 */}
      <div
        className="flex items-center gap-3 px-4 h-16 shrink-0"
        style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}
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
            <span className="font-extrabold text-sm tracking-tight text-white">
              AI Architect
            </span>
            <span className="text-[10px] text-gray-400 truncate">
              ZENITH Platform
            </span>
          </div>
        )}
      </div>

      {/* Navigation List matching Image 3 & 4 */}
      <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 rounded-xl transition-all duration-150 group relative ${
                collapsed ? 'justify-center px-0 py-2.5' : 'px-3.5 py-2.5'
              }`}
              style={{
                background: isActive
                  ? 'linear-gradient(135deg, #2563eb, #4f46e5)'
                  : 'transparent',
                color: isActive ? '#ffffff' : '#9ca3af',
                boxShadow: isActive ? '0 4px 14px rgba(37, 99, 235, 0.35)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                  e.currentTarget.style.color = '#ffffff';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#9ca3af';
                }
              }}
            >
              <Icon
                className="w-4 h-4 shrink-0 transition-transform group-hover:scale-105"
                style={{
                  color: isActive ? '#ffffff' : '#9ca3af',
                }}
              />

              {!collapsed && (
                <span className="text-xs font-medium truncate flex-1 text-left">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}

        {/* Settings Button */}
        <button
          onClick={onOpenSettings}
          title={collapsed ? 'Settings' : undefined}
          className={`w-full flex items-center gap-3 rounded-xl transition-all duration-150 text-gray-400 hover:text-white hover:bg-white/[0.04] ${
            collapsed ? 'justify-center px-0 py-2.5' : 'px-3.5 py-2.5'
          }`}
        >
          <Settings className="w-4 h-4 shrink-0" />
          {!collapsed && (
            <span className="text-xs font-medium truncate flex-1 text-left">
              Settings
            </span>
          )}
        </button>

        {/* Viva Defense Dossier button */}
        <button
          onClick={onOpenViva}
          title={collapsed ? 'Viva Defense Dossier' : undefined}
          className={`w-full flex items-center gap-3 rounded-xl transition-all duration-150 text-gray-400 hover:text-white hover:bg-white/[0.04] ${
            collapsed ? 'justify-center px-0 py-2.5' : 'px-3.5 py-2.5'
          }`}
        >
          <GraduationCap className="w-4 h-4 shrink-0 text-blue-400" />
          {!collapsed && (
            <span className="text-xs font-medium truncate flex-1 text-left text-blue-400">
              Viva Defense
            </span>
          )}
        </button>
      </nav>

      {/* Bottom Section matching Image 3 */}
      <div
        className="shrink-0 p-3 space-y-2"
        style={{ borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}
      >
        {/* Dark Mode toggle matching Image 3 */}
        <div
          className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-gray-400 hover:text-white transition ${
            collapsed ? 'justify-center px-0' : ''
          }`}
          style={{ background: 'rgba(255, 255, 255, 0.02)' }}
        >
          <Moon className="w-4 h-4 shrink-0 text-blue-400" />
          {!collapsed && <span className="text-xs font-medium">Dark Mode</span>}
        </div>

        {/* User Profile Card matching Image 3 */}
        <div
          className={`flex items-center gap-3 rounded-xl p-2 transition cursor-pointer hover:bg-white/[0.04] ${
            collapsed ? 'justify-center p-1' : ''
          }`}
          style={{
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.04)',
          }}
          onClick={onOpenSettings}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-xs"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
            }}
          >
            D
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-xs font-bold text-white truncate">
                Dheeraj
              </span>
              <span className="text-[10px] text-gray-400 truncate">
                dheeraj@example.com
              </span>
            </div>
          )}
          {!collapsed && (
            <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
          )}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center py-1 text-gray-500 hover:text-gray-300 transition text-[10px]"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
}
