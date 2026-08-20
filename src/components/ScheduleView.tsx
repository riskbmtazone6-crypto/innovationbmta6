import React, { useState } from 'react';
import { 
  Sun, 
  Sunset, 
  Clock, 
  Bus, 
  ClipboardCheck, 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  Plus,
  ArrowRight
} from 'lucide-react';
import type { ScheduleItem } from '../types';

interface ScheduleViewProps {
  schedules: ScheduleItem[];
  onStartInspection: (busNumber: string, route: string) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  schedules,
  onStartInspection,
}) => {
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(18);

  const daysOfWeek = [
    { label: 'จ.', number: 16, isPast: true },
    { label: 'อ.', number: 17, isPast: true },
    { label: 'พ.', number: 18, isToday: true, hasDot: true },
    { label: 'พฤ.', number: 19, isFuture: true },
    { label: 'ศ.', number: 20, isFuture: true },
    { label: 'ส.', number: 21, isWeekend: true },
    { label: 'อา.', number: 22, isWeekend: true },
  ];

  const currentSchedules = schedules.filter(
    (s) => s.dayNumber === selectedDayNumber || (selectedDayNumber === 18 && s.date === '2026-10-18')
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
          ตารางเวรปฏิบัติงาน
        </h2>
        <p className="text-sm md:text-base text-slate-400 mt-1">
          สัปดาห์ที่ 3 เดือน ตุลาคม 2566 | เขตการเดินรถที่ 6
        </p>
      </div>

      {/* Weekly Calendar Scroll */}
      <div className="flex overflow-x-auto hide-scrollbar gap-2.5 py-2 px-1 snap-x snap-mandatory">
        {daysOfWeek.map((day) => {
          const isSelected = selectedDayNumber === day.number;
          return (
            <div
              key={day.number}
              onClick={() => setSelectedDayNumber(day.number)}
              className={`shrink-0 w-[74px] h-[92px] rounded-2xl flex flex-col items-center justify-center snap-center cursor-pointer transition-all duration-200 select-none relative ${
                isSelected
                  ? 'border-2 border-indigo-500 bg-indigo-950/50 shadow-lg shadow-indigo-950/40 scale-105'
                  : 'border border-slate-800/80 bg-slate-900/60 hover:bg-slate-800/60'
              }`}
            >
              {day.hasDot && (
                <div className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full" />
              )}
              <span
                className={`text-xs uppercase font-bold ${
                  isSelected
                    ? 'text-indigo-400'
                    : day.isWeekend
                    ? 'text-rose-400'
                    : 'text-slate-400'
                }`}
              >
                {day.label}
              </span>
              <span
                className={`text-2xl font-black mt-0.5 ${
                  isSelected
                    ? 'text-white'
                    : day.isWeekend
                    ? 'text-rose-400'
                    : 'text-slate-200'
                }`}
              >
                {day.number}
              </span>
              {day.isToday && (
                <span className="text-[9px] font-bold text-indigo-400 uppercase mt-0.5">
                  วันนี้
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Shifts for Selected Day */}
      <div>
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-indigo-400" />
          <span>งานประจำวัน ({selectedDayNumber} ต.ค. 2566)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Shift 1: Active Morning Shift */}
          <div className="bg-slate-900/60 rounded-3xl border-l-4 border-l-indigo-500 border-y border-r border-slate-800/80 shadow-xl shadow-black/20 overflow-hidden relative">
            {/* Status Ribbon */}
            <div className="absolute top-0 right-0 bg-indigo-950/80 text-indigo-300 text-xs px-3.5 py-1 rounded-bl-2xl font-bold flex items-center gap-1.5 border-b border-l border-indigo-700/50">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
              <Bus className="w-4 h-4" />
              <span>กำลังปฏิบัติงาน</span>
            </div>

            <div className="p-5 md:p-6">
              <div className="flex items-center gap-3 mb-4 mt-1">
                <div className="w-11 h-11 rounded-2xl bg-slate-800 flex items-center justify-center text-white shadow-sm">
                  <Sun className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">
                    กะเช้า (ปกติ)
                  </h4>
                  <p className="text-xs text-slate-400 font-medium flex items-center gap-1 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>04:30 - 12:30 น.</span>
                  </p>
                </div>
              </div>

              {/* Route details box */}
              <div className="bg-slate-950/70 rounded-2xl p-4 mb-4 border border-slate-800/80">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-bold text-slate-400 mb-1">
                      สายรถ (Route)
                    </p>
                    <p className="text-2xl font-black text-indigo-400">145</p>
                    <p className="text-xs text-slate-300 truncate mt-0.5 font-medium">
                      ปากน้ำ - หมอชิต 2
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-400 mb-1">
                      เลขข้างรถ (Bus No.)
                    </p>
                    <div className="bg-slate-900 text-white px-2.5 py-1 rounded-lg inline-block font-mono font-bold text-sm border border-slate-700">
                      3-40112
                    </div>
                    <p className="text-xs text-slate-400 mt-1 font-medium">
                      รถปรับอากาศ (ยูโรทู)
                    </p>
                  </div>
                </div>
              </div>

              {/* Inspection Action Button */}
              <button
                onClick={() => onStartInspection('3-40112', '145')}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs md:text-sm py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/25 active:scale-95 cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4 text-indigo-200" />
                <span>บันทึกการตรวจรถคันนี้</span>
                <ArrowRight className="w-4 h-4 ml-auto" />
              </button>
            </div>
          </div>

          {/* Shift 2: Next Shift (OT) */}
          <div className="bg-slate-900/40 rounded-3xl border border-slate-800/60 shadow-lg shadow-black/10 overflow-hidden opacity-95 relative">
            {/* Status Ribbon */}
            <div className="absolute top-0 right-0 bg-slate-800/80 text-slate-400 text-xs px-3.5 py-1 rounded-bl-2xl font-bold flex items-center gap-1 border-b border-l border-slate-700">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>ถัดไป</span>
            </div>

            <div className="p-5 md:p-6">
              <div className="flex items-center gap-3 mb-4 mt-1">
                <div className="w-11 h-11 rounded-2xl bg-slate-800 flex items-center justify-center text-white shadow-sm">
                  <Sunset className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">
                    กะเสริม (โอที)
                  </h4>
                  <p className="text-xs text-slate-400 font-medium flex items-center gap-1 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>13:30 - 17:30 น.</span>
                  </p>
                </div>
              </div>

              {/* Route details box */}
              <div className="bg-slate-950/70 rounded-2xl p-4 border border-slate-800/80">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-bold text-slate-400 mb-1">
                      สายรถ (Route)
                    </p>
                    <p className="text-2xl font-black text-slate-300">145</p>
                    <p className="text-xs text-slate-400 truncate mt-0.5 font-medium">
                      ปากน้ำ - แฮปปี้แลนด์
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-400 mb-1">
                      เลขข้างรถ (Bus No.)
                    </p>
                    <div className="bg-slate-900 text-slate-300 px-2.5 py-1 rounded-lg inline-block font-mono font-bold text-sm border border-slate-700">
                      3-40112
                    </div>
                    <p className="text-xs text-slate-400 mt-1 font-medium">
                      คันเดิม
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
