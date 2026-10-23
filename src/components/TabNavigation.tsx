'use client';

import React from 'react';
import { ActiveTab } from '@/types/blueprint';
import { 
  FileText, 
  Layers, 
  Database, 
  Globe, 
  DollarSign, 
  ShieldCheck, 
  Container, 
  Package 
} from 'lucide-react';

interface TabNavigationProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

interface TabItem {
  id: ActiveTab;
  index: number;
  label: string;
  badge: string;
  icon: React.ElementType;
}

const TABS: TabItem[] = [
  { id: 'requirements', index: 1, label: 'Requirements', badge: 'PRD & Roles', icon: FileText },
  { id: 'architecture', index: 2, label: 'System Architecture', badge: 'Mermaid', icon: Layers },
  { id: 'database', index: 3, label: 'Database Design', badge: 'ERD & SQL', icon: Database },
  { id: 'api', index: 4, label: 'API Playground', badge: 'Postman', icon: Globe },
  { id: 'costs', index: 5, label: 'Cloud Costs', badge: 'Formula', icon: DollarSign },
  { id: 'security', index: 6, label: 'Security & Compliance', badge: 'STRIDE', icon: ShieldCheck },
  { id: 'devops', index: 7, label: 'DevOps & Infra', badge: 'Docker/K8s', icon: Container },
  { id: 'export', index: 8, label: 'Export Center', badge: 'ZIP Bundle', icon: Package }
];

export default function TabNavigation({ activeTab, onSelectTab }: TabNavigationProps) {
  return (
    <div className="sticky top-16 z-30 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-md py-2 border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border shrink-0 ${
                  isActive
                    ? 'bg-white dark:bg-slate-900 border-indigo-400 dark:border-indigo-600 text-indigo-700 dark:text-indigo-300 shadow-sm'
                    : 'bg-transparent border-transparent text-slate-600 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                }`}>
                  {tab.index}
                </span>
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-400'
                }`}>
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
