import React from 'react';
import { 
  Bus, 
  ClipboardCheck, 
  History, 
  Calendar, 
  AlertOctagon, 
  MapPin, 
  HelpCircle, 
  Settings, 
  CheckCircle2, 
  FileSpreadsheet,
  HardDrive
} from 'lucide-react';
import type { TabType } from '../types';

interface NavigationDrawerProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
  onOpenProfile: () => void;
  onOpenGoogleSync: () => void;
  isGoogleConnected: boolean;
  emergencyCount: number;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  currentTab,
  onTabChange,
  onOpenProfile,
  onOpenGoogleSync,
  isGoogleConnected,
  emergencyCount,
}) => {
  return (
    <aside className="hidden md:flex flex-col h-[calc(100vh-4rem)] w-80 bg-slate-900 border-r border-slate-800 fixed left-0 top-16 z-40 py-6 px-4">
      {/* Profile Card */}
      <div 
        onClick={onOpenProfile}
        className="flex items-center gap-3.5 mb-6 px-3.5 py-3 rounded-2xl bg-slate-800/60 hover:bg-slate-800 transition-all cursor-pointer border border-slate-700/60 group"
      >
        <div className="w-11 h-11 rounded-xl overflow-hidden border border-indigo-500/40 shrink-0 bg-slate-800">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAn4HPkwvJWDpovMsu-ocCL7E_eJJB1O0nPHM5kCh6w_NPJY3oovneWT13svL1qjbWJ1PtxN_yE98MV3d0GskUfRRVNaeSpbmdb9C-HJwaAorfzQACfmwGw1z63CdOiDiDUgC-v6R_dm3hksi8A1_TGq7AV8eKVtYc-V7mga4ddit5ivlCZz9l3eNOwRKW_2wc1xsgFkuJuqhNTAVdclvXjwQTQxGCNDauQWkcFLPnQdJj3128RqhiHnQ"
            alt="Staff Profile"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-xs font-bold text-white flex items-center justify-between">
            <span>Staff: 60421</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
              ออนไลน์
            </span>
          </h2>
          <p className="text-xs text-slate-300 font-medium truncate mt-0.5">นายสมชาย รักดี</p>
          <p className="text-[11px] text-slate-500 truncate">Zone 6 Control</p>
        </div>
      </div>

      {/* Main Navigation Links */}
      <div className="flex flex-col gap-1.5 flex-1 overflow-y-auto">
        <button
          onClick={() => onTabChange('dashboard')}
          className={`flex items-center justify-between px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
            currentTab === 'dashboard'
              ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
              : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <Bus className={`w-5 h-5 ${currentTab === 'dashboard' ? 'text-indigo-400' : 'text-slate-500'}`} />
            <span>ภาพรวมการเดินรถ (Dashboard)</span>
          </div>
        </button>

        <button
          onClick={() => onTabChange('inspections')}
          className={`flex items-center justify-between px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
            currentTab === 'inspections'
              ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
              : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <ClipboardCheck className={`w-5 h-5 ${currentTab === 'inspections' ? 'text-indigo-400' : 'text-slate-500'}`} />
            <span>ตรวจความพร้อมรถ (Inspection)</span>
          </div>
        </button>

        <button
          onClick={() => onTabChange('reports')}
          className={`flex items-center justify-between px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
            currentTab === 'reports'
              ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
              : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <History className={`w-5 h-5 ${currentTab === 'reports' ? 'text-indigo-400' : 'text-slate-500'}`} />
            <span>ประวัติการตรวจ (Reports)</span>
          </div>
        </button>

        <button
          onClick={() => onTabChange('schedule')}
          className={`flex items-center justify-between px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
            currentTab === 'schedule'
              ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
              : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <Calendar className={`w-5 h-5 ${currentTab === 'schedule' ? 'text-indigo-400' : 'text-slate-500'}`} />
            <span>ตารางเวรปฏิบัติงาน (Schedule)</span>
          </div>
        </button>

        <button
          onClick={() => onTabChange('emergency')}
          className={`flex items-center justify-between px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
            currentTab === 'emergency'
              ? 'bg-rose-950/60 text-rose-300 border border-rose-800/80 shadow-sm'
              : 'text-rose-400 hover:bg-rose-950/30'
          }`}
        >
          <div className="flex items-center gap-3">
            <AlertOctagon className="w-5 h-5 text-rose-400" />
            <span>แจ้งเหตุฉุกเฉิน (Emergency)</span>
          </div>
          {emergencyCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-xs font-bold animate-pulse">
              {emergencyCount}
            </span>
          )}
        </button>

        {/* Divider */}
        <div className="my-3 border-t border-slate-800" />

        {/* Google Workspace Banner Card - Styled like the Pro card in Sleek theme */}
        <div 
          onClick={onOpenGoogleSync}
          className="p-4 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-700 text-white shadow-lg shadow-indigo-500/10 cursor-pointer hover:opacity-95 transition-all"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
              Google Workspace
            </span>
            <span className={`w-2 h-2 rounded-full ${isGoogleConnected ? 'bg-emerald-400 shadow-xs' : 'bg-amber-300'}`} />
          </div>
          <p className="text-xs leading-relaxed text-indigo-100/80">
            {isGoogleConnected ? 'ซิงก์ข้อมูลลง Drive & Sheets อัตโนมัติ' : 'คลิกเพื่อเชื่อมต่อ Drive & Sheets'}
          </p>
          <button className="w-full mt-3 bg-white/20 hover:bg-white/30 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5">
            <span>{isGoogleConnected ? 'จัดการการซิงก์' : 'เชื่อมต่อตอนนี้'}</span>
          </button>
        </div>

        <button
          onClick={onOpenProfile}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 mt-1 transition-colors"
        >
          <Settings className="w-4 h-4 text-slate-500" />
          <span>ตั้งค่าผู้ใช้งาน (Profile Settings)</span>
        </button>
      </div>

      {/* Footer Info */}
      <div className="mt-auto pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-slate-400">ขสมก. เขต 6</span>
        </div>
        <span className="font-mono text-[11px] bg-slate-800/80 text-slate-400 px-2 py-0.5 rounded-md border border-slate-700">
          v2.4.0
        </span>
      </div>
    </aside>
  );
};
