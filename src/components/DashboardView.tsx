import React, { useState } from 'react';
import { 
  Download, 
  CheckSquare, 
  CheckCircle2, 
  Bus, 
  AlertTriangle, 
  TrendingUp,
  FileSpreadsheet,
  HardDrive,
  Check,
  RefreshCw,
  Eye
} from 'lucide-react';
import type { InspectionRecord, EmergencyReport } from '../types';

interface DashboardViewProps {
  inspections: InspectionRecord[];
  emergencies: EmergencyReport[];
  onDownloadReport: () => void;
  onOpenGoogleSync: () => void;
  onNavigateTab: (tab: any) => void;
  isExporting?: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  inspections,
  emergencies,
  onDownloadReport,
  onOpenGoogleSync,
  onNavigateTab,
  isExporting = false,
}) => {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  // Dynamic calculations based on Firestore records
  const totalBuses = 350;
  const passedCount = inspections.filter(i => i.status === 'passed').length;
  const failedCount = inspections.filter(i => i.status === 'failed').length;
  const totalInspections = inspections.length > 0 ? (140 + inspections.length - 4) : 142;
  const passRate = inspections.length > 0
    ? ((passedCount / (passedCount + failedCount || 1)) * 100).toFixed(1)
    : '94.5';

  const readyBuses = Math.min(350, 310 + (passedCount > 3 ? passedCount - 3 : 0));
  const activeEmergencies = emergencies.filter(e => e.status !== 'resolved').length || 3;

  // Weekly Stats (Mon - Sun)
  const weeklyData = [
    { day: 'จ.', passed: 120, issues: 12, total: 132, passedH: 60, issueH: 10 },
    { day: 'อ.', passed: 135, issues: 8, total: 143, passedH: 75, issueH: 8 },
    { day: 'พ.', passed: 142, issues: 5, total: 147, passedH: 85, issueH: 5 },
    { day: 'พฤ.', passed: 138, issues: 15, total: 153, passedH: 70, issueH: 15 },
    { day: 'ศ.', passed: 145, issues: 4, total: 149, passedH: 90, issueH: 4, isToday: true },
    { day: 'ส.', passed: 90, issues: 2, total: 92, passedH: 45, issueH: 5, isWeekend: true },
    { day: 'อา.', passed: 85, issues: 3, total: 88, passedH: 40, issueH: 6, isWeekend: true },
  ];

  return (
    <div className="space-y-6 pb-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 mt-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            ภาพรวมการปฏิบัติงาน
          </h2>
          <p className="text-sm md:text-base text-slate-400 mt-1">
            เขตการเดินรถที่ 6 | สรุปข้อมูลประจำวันที่ 24 ตุลาคม 2566
          </p>
        </div>

        {/* Download & Google Export Buttons */}
        <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
          <button
            onClick={onDownloadReport}
            disabled={isExporting}
            className="flex-1 md:flex-initial bg-indigo-600 text-white hover:bg-indigo-500 active:scale-95 h-11 px-5 rounded-xl font-semibold text-xs md:text-sm shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {isExporting ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{isExporting ? 'กำลังส่งออก...' : 'ดาวน์โหลดรายงาน'}</span>
          </button>

          <button
            onClick={onOpenGoogleSync}
            title="ส่งออกไปยัง Google Sheets & Drive"
            className="bg-slate-800/90 border border-slate-700 hover:bg-slate-700 text-slate-200 active:scale-95 h-11 px-4 rounded-xl font-medium text-xs shadow-sm flex items-center justify-center gap-2 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Google Sheets / Drive</span>
          </button>
        </div>
      </div>

      {/* KPI Grid (Bento Style with Sleek theme) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Inspections Today */}
        <div 
          onClick={() => onNavigateTab('reports')}
          className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 flex flex-col justify-between hover:border-indigo-500/40 hover:bg-slate-900/90 transition-all cursor-pointer group shadow-xl shadow-black/20"
        >
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              จำนวนการตรวจวันนี้
            </span>
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
              <CheckSquare className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-bold text-white block tracking-tight">
              {totalInspections}
            </span>
            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1 mt-1.5">
              <TrendingUp className="w-3.5 h-3.5" /> +12% จากเมื่อวาน
            </span>
          </div>
        </div>

        {/* KPI 2: Pass Rate */}
        <div 
          onClick={() => onNavigateTab('reports')}
          className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 flex flex-col justify-between hover:border-emerald-500/40 hover:bg-slate-900/90 transition-all cursor-pointer group shadow-xl shadow-black/20"
        >
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              อัตราผ่านการตรวจ
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-bold text-white block tracking-tight">
              {passRate}%
            </span>
            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1 mt-1.5">
              <TrendingUp className="w-3.5 h-3.5" /> +2.1% จากสัปดาห์ที่แล้ว
            </span>
          </div>
        </div>

        {/* KPI 3: Buses Ready */}
        <div 
          onClick={() => onNavigateTab('schedule')}
          className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 flex flex-col justify-between hover:border-indigo-500/40 hover:bg-slate-900/90 transition-all cursor-pointer group shadow-xl shadow-black/20"
        >
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              รถพร้อมให้บริการ
            </span>
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
              <Bus className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white tracking-tight">
                {readyBuses}
              </span>
              <span className="text-sm font-medium text-slate-400">
                / {totalBuses} คัน
              </span>
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-slate-800 rounded-full h-2 mt-3 overflow-hidden">
              <div
                className="bg-indigo-500 h-2 rounded-full transition-all duration-500 shadow-sm shadow-indigo-500/50"
                style={{ width: `${(readyBuses / totalBuses) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI 4: Emergencies / Repairs */}
        <div 
          onClick={() => onNavigateTab('emergency')}
          className="bg-slate-900/60 border border-rose-900/50 rounded-3xl p-5 flex flex-col justify-between hover:border-rose-500/60 hover:bg-slate-900/90 transition-all cursor-pointer relative overflow-hidden group shadow-xl shadow-black/20"
        >
          {/* Subtle warning watermark */}
          <div className="absolute -right-6 -top-6 opacity-[0.06] text-rose-500 pointer-events-none">
            <AlertTriangle className="w-32 h-32" />
          </div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">
              เหตุฉุกเฉิน / แจ้งซ่อม
            </span>
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="relative z-10">
            <span className="text-3xl font-bold text-rose-400 block tracking-tight">
              {activeEmergencies}
            </span>
            <span className="text-xs text-slate-400 flex items-center gap-1 mt-1 truncate">
              รถเสียระหว่างทาง 1, แอร์ขัดข้อง 2
            </span>
          </div>
        </div>
      </div>

      {/* Complex Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Donut Chart Card */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 lg:col-span-1 flex flex-col justify-between shadow-xl shadow-black/20 hover:border-indigo-500/40 transition-all">
          <h3 className="text-lg font-bold text-white mb-4 tracking-tight">
            สถานะรถโดยสารทั้งหมด
          </h3>

          <div className="flex-1 flex flex-col items-center justify-center relative py-4">
            {/* SVG Donut Chart */}
            <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 36 36">
              {/* Background circle */}
              <circle
                cx="18"
                cy="18"
                r="15.9155"
                fill="none"
                stroke="#1e293b"
                strokeWidth="3.5"
              />
              {/* Ready: 88% (stroke-dasharray 88, 100) */}
              <circle
                cx="18"
                cy="18"
                r="15.9155"
                fill="none"
                stroke="#10b981"
                strokeWidth="3.5"
                strokeDasharray="88, 100"
                strokeDashoffset="0"
                strokeLinecap="round"
                className="transition-all duration-700"
              />
              {/* Pending: 7% */}
              <circle
                cx="18"
                cy="18"
                r="15.9155"
                fill="none"
                stroke="#6366f1"
                strokeWidth="3.5"
                strokeDasharray="7, 100"
                strokeDashoffset="-88"
                strokeLinecap="round"
                className="transition-all duration-700"
              />
              {/* Repair / Emergency: 5% */}
              <circle
                cx="18"
                cy="18"
                r="15.9155"
                fill="none"
                stroke="#f43f5e"
                strokeWidth="3.5"
                strokeDasharray="5, 100"
                strokeDashoffset="-95"
                strokeLinecap="round"
                className="transition-all duration-700"
              />
            </svg>

            {/* Inner Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-extrabold text-white tracking-tight">
                350
              </span>
              <span className="text-xs text-slate-400 font-medium">
                คันทั้งหมด
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-col gap-2.5 mt-2 w-full pt-4 border-t border-slate-800">
            <div className="flex justify-between items-center text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-slate-300">พร้อมให้บริการ</span>
              </div>
              <span className="font-bold text-white font-mono">310 (88%)</span>
            </div>
            <div className="flex justify-between items-center text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-indigo-500" />
                <span className="text-slate-300">รอตรวจสภาพ</span>
              </div>
              <span className="font-bold text-white font-mono">25 (7%)</span>
            </div>
            <div className="flex justify-between items-center text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                <span className="text-slate-300">แจ้งซ่อม / ฉุกเฉิน</span>
              </div>
              <span className="font-bold text-white font-mono">15 (5%)</span>
            </div>
          </div>
        </div>

        {/* Weekly Stats Bar Chart Card */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 lg:col-span-2 flex flex-col justify-between shadow-xl shadow-black/20 hover:border-indigo-500/40 transition-all">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <h3 className="text-lg font-bold text-white tracking-tight">
              สถิติการตรวจสภาพรายสัปดาห์
            </h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <div className="w-3 h-3 bg-indigo-500 rounded-xs" />
                <span>ตรวจผ่าน</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <div className="w-3 h-3 bg-slate-700 rounded-xs" />
                <span>พบปัญหา</span>
              </div>
            </div>
          </div>

          {/* Bar Chart Canvas with Grid */}
          <div className="flex-1 flex items-end gap-2 sm:gap-6 mt-4 relative pt-10 h-64">
            {/* Grid horizontal lines */}
            <div className="absolute inset-0 flex flex-col justify-between pb-8 pointer-events-none">
              <div className="w-full h-[1px] bg-slate-800 relative">
                <span className="absolute -top-3 -left-6 text-[10px] text-slate-500 font-mono">150</span>
              </div>
              <div className="w-full h-[1px] bg-slate-800 relative">
                <span className="absolute -top-3 -left-6 text-[10px] text-slate-500 font-mono">100</span>
              </div>
              <div className="w-full h-[1px] bg-slate-800 relative">
                <span className="absolute -top-3 -left-6 text-[10px] text-slate-500 font-mono">50</span>
              </div>
              <div className="w-full h-[1px] bg-slate-700" />
            </div>

            {/* Days Bars (Mon to Sun) */}
            {weeklyData.map((item, index) => (
              <div
                key={item.day}
                onMouseEnter={() => setHoveredBar(index)}
                onMouseLeave={() => setHoveredBar(null)}
                className="flex-1 flex flex-col justify-end items-center group h-full pb-8 z-10 cursor-pointer"
              >
                <div className="w-full max-w-[40px] flex flex-col justify-end h-full relative">
                  {/* Tooltip on hover */}
                  {hoveredBar === index && (
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-800 border border-slate-700 text-white text-[11px] py-1 px-2.5 rounded-lg shadow-xl whitespace-nowrap pointer-events-none z-30 flex items-center gap-1.5 animate-in fade-in">
                      <span className="text-indigo-400 font-medium">ผ่าน {item.passed}</span>
                      <span className="text-slate-500">|</span>
                      <span className="text-rose-400 font-medium">ปัญหา {item.issues}</span>
                    </div>
                  )}

                  {/* Issues bar (Top segment) */}
                  <div
                    className="bg-slate-700 w-full rounded-t-sm transition-all duration-300 group-hover:brightness-125"
                    style={{ height: `${item.issueH}%` }}
                  />
                  {/* Passed bar (Bottom segment) */}
                  <div
                    className={`${
                      item.isWeekend ? 'bg-indigo-600/70' : 'bg-indigo-500'
                    } w-full transition-all duration-300 group-hover:brightness-110`}
                    style={{ height: `${item.passedH}%` }}
                  />
                </div>

                <span
                  className={`absolute bottom-1 text-xs font-semibold ${
                    item.isToday
                      ? 'text-indigo-400 font-bold underline underline-offset-4 decoration-2'
                      : item.isWeekend
                      ? 'text-rose-400'
                      : 'text-slate-400'
                  }`}
                >
                  {item.day}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
