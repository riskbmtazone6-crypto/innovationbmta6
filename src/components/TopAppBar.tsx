import React from 'react';
import { Bus, User, Cloud, FileSpreadsheet } from 'lucide-react';
import type { TabType } from '../types';

interface TopAppBarProps {
  currentTab: TabType;
  onOpenProfile: () => void;
  onOpenGoogleSync: () => void;
  isGoogleConnected: boolean;
  userEmail?: string | null;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  onOpenProfile,
  onOpenGoogleSync,
  isGoogleConnected,
  userEmail,
}) => {
  return (
    <header className="fixed top-0 w-full z-50 bg-slate-900/85 backdrop-blur-xl text-white border-b border-slate-800/80 flex justify-between items-center h-16 px-4 md:px-8 transition-colors duration-200 shadow-lg shadow-black/20">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center overflow-hidden border border-indigo-400/30 shrink-0 shadow-md shadow-indigo-500/20">
          <Bus className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base md:text-lg font-bold tracking-tight text-white flex items-center gap-2">
            BMTA Zone 6
            <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-indigo-300 border border-slate-700">
              Operations Hub
            </span>
          </h1>
        </div>
      </div>

      {/* Right Controls: Google Drive/Sheets Sync button & Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={onOpenGoogleSync}
          title="Google Drive & Sheets Sync"
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
            isGoogleConnected
              ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/60 hover:bg-emerald-900/80'
              : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'
          }`}
        >
          <FileSpreadsheet className={`w-4 h-4 ${isGoogleConnected ? 'text-emerald-400' : 'text-slate-400'}`} />
          <span className="hidden sm:inline">
            {isGoogleConnected ? 'Drive & Sheets ซิงก์แล้ว' : 'เชื่อมต่อ Drive & Sheets'}
          </span>
        </button>

        <button
          onClick={onOpenProfile}
          aria-label="Staff Profile"
          className="w-9 h-9 rounded-full flex items-center justify-center text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors duration-200 border border-slate-700"
        >
          <User className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
