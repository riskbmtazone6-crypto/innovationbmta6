import React from 'react';
import { 
  ClipboardCheck, 
  History, 
  Calendar, 
  AlertOctagon, 
  LayoutDashboard 
} from 'lucide-react';
import type { TabType } from '../types';

interface BottomNavBarProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
  emergencyCount: number;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentTab,
  onTabChange,
  emergencyCount,
}) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl border-t border-slate-800 bg-slate-900/95 backdrop-blur-xl shadow-2xl flex justify-around items-center h-20 px-2 pb-safe">
      {/* 1. Inspections */}
      <button
        onClick={() => onTabChange('inspections')}
        className={`flex flex-col items-center justify-center transition-all duration-150 active:scale-95 ${
          currentTab === 'inspections'
            ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 rounded-xl px-3 py-1.5 font-bold'
            : 'text-slate-400 p-2 hover:bg-slate-800/60'
        }`}
      >
        <ClipboardCheck className="w-5 h-5 mb-0.5" />
        <span className="text-[11px] leading-tight">Inspect</span>
      </button>

      {/* 2. Reports */}
      <button
        onClick={() => onTabChange('reports')}
        className={`flex flex-col items-center justify-center transition-all duration-150 active:scale-95 ${
          currentTab === 'reports'
            ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 rounded-xl px-3 py-1.5 font-bold'
            : 'text-slate-400 p-2 hover:bg-slate-800/60'
        }`}
      >
        <History className="w-5 h-5 mb-0.5" />
        <span className="text-[11px] leading-tight">Reports</span>
      </button>

      {/* 3. Schedule */}
      <button
        onClick={() => onTabChange('schedule')}
        className={`flex flex-col items-center justify-center transition-all duration-150 active:scale-95 ${
          currentTab === 'schedule'
            ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 rounded-xl px-3 py-1.5 font-bold'
            : 'text-slate-400 p-2 hover:bg-slate-800/60'
        }`}
      >
        <Calendar className="w-5 h-5 mb-0.5" />
        <span className="text-[11px] leading-tight">Schedule</span>
      </button>

      {/* 4. Emergency */}
      <button
        onClick={() => onTabChange('emergency')}
        className={`relative flex flex-col items-center justify-center transition-all duration-150 active:scale-95 ${
          currentTab === 'emergency'
            ? 'bg-rose-950/80 text-rose-300 border border-rose-800/80 rounded-xl px-3 py-1.5 font-bold'
            : 'text-rose-400 p-2 hover:bg-rose-950/30'
        }`}
      >
        <AlertOctagon className="w-5 h-5 mb-0.5" />
        <span className="text-[11px] leading-tight">Emergency</span>
        {emergencyCount > 0 && currentTab !== 'emergency' && (
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
        )}
      </button>

      {/* 5. Dashboard */}
      <button
        onClick={() => onTabChange('dashboard')}
        className={`flex flex-col items-center justify-center transition-all duration-150 active:scale-95 ${
          currentTab === 'dashboard'
            ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 rounded-xl px-3 py-1.5 font-bold'
            : 'text-slate-400 p-2 hover:bg-slate-800/60'
        }`}
      >
        <LayoutDashboard className="w-5 h-5 mb-0.5" />
        <span className="text-[11px] leading-tight">Dashboard</span>
      </button>
    </nav>
  );
};
