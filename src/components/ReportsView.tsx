import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  User, 
  MapPin, 
  Wrench, 
  ChevronRight, 
  ChevronLeft,
  FileSpreadsheet,
  Filter,
  Plus
} from 'lucide-react';
import type { InspectionRecord } from '../types';

interface ReportsViewProps {
  inspections: InspectionRecord[];
  onSelectInspection: (inspection: InspectionRecord) => void;
  onOpenNewInspection: () => void;
  onExportSheets: () => void;
  isExporting?: boolean;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  inspections,
  onSelectInspection,
  onOpenNewInspection,
  onExportSheets,
  isExporting = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'passed' | 'failed'>('all');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  const filteredInspections = useMemo(() => {
    return inspections.filter((item) => {
      const matchSearch =
        searchTerm === '' ||
        item.busNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.staffName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchStatus =
        statusFilter === 'all' || item.status === statusFilter;

      const matchDate =
        !selectedDate || item.date.includes(selectedDate) || item.createdAt.startsWith(selectedDate);

      return matchSearch && matchStatus && matchDate;
    });
  }, [inspections, searchTerm, statusFilter, selectedDate]);

  const totalPages = Math.ceil(filteredInspections.length / itemsPerPage) || 1;
  const paginatedItems = filteredInspections.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-6 pb-6">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            ประวัติการตรวจ (Historical Reports)
          </h2>
          <p className="text-sm md:text-base text-slate-400 mt-1">
            บันทึกผลการตรวจสอบสภาพรถโดยสารประจำทาง เขตการเดินรถที่ 6
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onExportSheets}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-950/60 text-emerald-300 border border-emerald-700/60 rounded-xl hover:bg-emerald-900/80 font-semibold text-xs transition-all shadow-sm cursor-pointer disabled:opacity-50"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>{isExporting ? 'กำลังส่งออก Sheet...' : 'ส่งออก Google Sheets'}</span>
          </button>

          <button
            onClick={onOpenNewInspection}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 font-semibold text-xs transition-all shadow-lg shadow-indigo-600/20 active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>ตรวจรถคันใหม่</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-slate-900/70 p-4 rounded-3xl border border-slate-800/80 shadow-xl shadow-black/20 flex flex-col md:flex-row gap-3">
        {/* Search input */}
        <div className="flex-1 relative">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="ค้นหาด้วยเลขข้างรถ (เช่น 6-50123, 6-50341)"
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-800 bg-slate-950/70 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-sm text-white outline-none transition-all placeholder-slate-500"
          />
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950/80 rounded-xl border border-slate-800 self-start md:self-auto overflow-x-auto">
          <button
            onClick={() => { setStatusFilter('all'); setCurrentPage(1); }}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              statusFilter === 'all'
                ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ทั้งหมด ({inspections.length})
          </button>
          <button
            onClick={() => { setStatusFilter('passed'); setCurrentPage(1); }}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              statusFilter === 'passed'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-emerald-400'
            }`}
          >
            ผ่าน ({inspections.filter(i => i.status === 'passed').length})
          </button>
          <button
            onClick={() => { setStatusFilter('failed'); setCurrentPage(1); }}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              statusFilter === 'failed'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-rose-400'
            }`}
          >
            ไม่ผ่าน ({inspections.filter(i => i.status === 'failed').length})
          </button>
        </div>

        {/* Date Filter & Search Action */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowDatePicker(!showDatePicker)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all ${
              selectedDate
                ? 'bg-indigo-950/60 text-indigo-300 border-indigo-700/60'
                : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <CalendarIcon className="w-4 h-4 text-slate-400" />
            <span>{selectedDate ? selectedDate : 'ตัวกรองวันที่'}</span>
            {selectedDate && (
              <span 
                onClick={(e) => { e.stopPropagation(); setSelectedDate(''); }}
                className="ml-1 text-xs text-rose-400 hover:text-rose-300 font-bold"
              >
                ✕
              </span>
            )}
          </button>

          <button
            onClick={() => setCurrentPage(1)}
            className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all font-semibold text-sm whitespace-nowrap shadow-md shadow-indigo-600/20 active:scale-95 cursor-pointer"
          >
            ค้นหา
          </button>
        </div>
      </div>

      {/* Date Picker Drawer if toggled */}
      {showDatePicker && (
        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-xl flex flex-wrap items-center gap-3">
          <label className="text-xs font-bold text-slate-300">เลือกวันที่:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setShowDatePicker(false);
              setCurrentPage(1);
            }}
            className="px-3 py-2 border border-slate-700 rounded-lg text-sm bg-slate-950 text-white focus:border-indigo-500"
          />
          <button
            onClick={() => { setSelectedDate(''); setShowDatePicker(false); }}
            className="text-xs text-slate-400 hover:text-slate-200 underline"
          >
            ล้างตัวกรอง
          </button>
        </div>
      )}

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5">
        {paginatedItems.map((item) => (
          <div
            key={item.id}
            className="bg-slate-900/60 border border-slate-800/80 rounded-3xl overflow-hidden hover:border-indigo-500/40 hover:bg-slate-900/90 transition-all flex flex-col justify-between group shadow-xl shadow-black/20"
          >
            <div className="p-5">
              {/* Card Header: Bus Number & Status Badge */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                    เลขข้างรถ (สาย {item.route})
                  </div>
                  <div className="text-2xl font-extrabold text-white tracking-tight">
                    {item.busNumber}
                  </div>
                </div>

                {item.status === 'passed' ? (
                  <div className="px-3.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>ผ่าน</span>
                  </div>
                ) : (
                  <div className="px-3.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-bold flex items-center gap-1.5">
                    <XCircle className="w-4 h-4 text-rose-400" />
                    <span>ไม่ผ่าน</span>
                  </div>
                )}
              </div>

              {/* Card Meta Details */}
              <div className="space-y-2.5 text-sm text-slate-400">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="text-slate-300">{item.date}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="text-slate-300">{item.staffName} (รหัส {item.staffId})</span>
                </div>
                {item.depot && (
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="text-slate-300">{item.depot}</span>
                  </div>
                )}

                {/* Issues if failed */}
                {item.status === 'failed' && item.issues && item.issues.length > 0 && (
                  <div className="flex items-start gap-2.5 pt-1 text-rose-400 font-medium bg-rose-950/40 p-2.5 rounded-xl border border-rose-900/50">
                    <Wrench className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                    <span className="text-xs">{item.issues.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Card Footer: Detail Link */}
            <div className="px-5 py-3 bg-slate-950/50 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                {Object.values(item.checkItems || {}).filter(Boolean).length}/{Object.keys(item.checkItems || {}).length || 11} รายการผ่าน
              </span>
              <button
                onClick={() => onSelectInspection(item)}
                className="text-indigo-400 hover:text-indigo-300 font-bold text-xs flex items-center gap-1 cursor-pointer group-hover:translate-x-0.5 transition-transform"
              >
                <span>ดูรายละเอียด</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredInspections.length === 0 && (
        <div className="text-center py-16 bg-slate-900/50 rounded-3xl border border-slate-800">
          <Search className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-base font-semibold text-white">ไม่พบข้อมูลการตรวจสภาพ</p>
          <p className="text-xs text-slate-400 mt-1">ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองวันที่</p>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="mt-8 flex justify-center items-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="w-10 h-10 flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-all shadow-xs"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              onClick={() => setCurrentPage(pageNum)}
              className={`w-10 h-10 flex items-center justify-center rounded-xl text-sm font-bold transition-all shadow-xs ${
                currentPage === pageNum
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="w-10 h-10 flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-all shadow-xs"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
