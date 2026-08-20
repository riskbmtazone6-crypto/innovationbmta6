import React from 'react';
import { 
  X, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  User, 
  MapPin, 
  Bus, 
  FileSpreadsheet, 
  HardDrive,
  Camera,
  AlertTriangle
} from 'lucide-react';
import type { InspectionRecord } from '../types';

interface InspectionDetailModalProps {
  inspection: InspectionRecord | null;
  onClose: () => void;
  onExportSheets?: () => void;
}

export const InspectionDetailModal: React.FC<InspectionDetailModalProps> = ({
  inspection,
  onClose,
  onExportSheets,
}) => {
  if (!inspection) return null;

  const checkItemTitles: Record<string, string> = {
    'body_condition': '1.1 สภาพตัวถังภายนอกและสีรถ (ไม่มีรอยชนหนัก/แตกร้าว)',
    'doors_system': '1.2 ประตูโดยสารและวาล์วปลดล็อกลมฉุกเฉิน',
    'lighting_system': '1.3 ระบบไฟส่องสว่างและไฟสัญญาณ (ไฟหน้า/ท้าย/เบรก/เลี้ยว)',
    'mirrors_wipers': '1.4 กระจกมองข้าง กระจกผู้โดยสาร และที่ปัดน้ำฝน',
    'cabin_cleanliness': '1.5 ความสะอาดห้องโดยสาร ทางเดิน และเบาะที่นั่ง',
    'air_conditioning': '1.6 ระบบปรับอากาศ พัดลมระบายอากาศ และ Roof Hatch',
    'bus_signage_display': '1.7 ป้ายบอกเส้นทางและป้ายไฟ LED แสดงสายรถ',
    'handrails_bells': '1.8 ราวจับ ห่วงยึดเกาะ และปุ่มกริ่งสัญญาณหยุดรถ',
    'safety_equipment': '2.1 ถังดับเพลิงและค้อนทุบกระจกพร้อมใช้งาน',
    'brake_tires': '2.2 ระบบเบรกและแรงดันลมยางอยู่ในเกณฑ์มาตรฐาน',
    'staff_uniform': '3.1 ความพร้อมและการแต่งกายของพนักงาน',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-800 overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
              <Bus className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold">รายละเอียดผลการตรวจสภาพรถ</h3>
              <p className="text-xs text-slate-400">
                เลขข้างรถ {inspection.busNumber} • สาย {inspection.route}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Status Banner */}
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between ${
              inspection.status === 'passed'
                ? 'bg-emerald-950/60 border-emerald-800/80 text-emerald-300'
                : 'bg-rose-950/60 border-rose-800/80 text-rose-300'
            }`}
          >
            <div className="flex items-center gap-3">
              {inspection.status === 'passed' ? (
                <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />
              ) : (
                <XCircle className="w-8 h-8 text-rose-400 shrink-0" />
              )}
              <div>
                <p className="font-bold text-base text-white">
                  {inspection.status === 'passed' ? 'ผ่านเกณฑ์มาตรฐานการตรวจ' : 'ไม่ผ่านเกณฑ์การตรวจสภาพ'}
                </p>
                <p className="text-xs opacity-80">
                  {inspection.status === 'passed'
                    ? 'รถอยู่ในสภาพพร้อมให้บริการบนเส้นทางเดินรถ'
                    : 'ต้องส่งเข้าซ่อมบำรุงและแก้ไขข้อบกพร่องก่อนออกให้บริการ'}
                </p>
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                inspection.status === 'passed'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}
            >
              {inspection.status === 'passed' ? 'PASSED' : 'FAILED'}
            </span>
          </div>

          {/* Meta Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-950/70 p-4 rounded-2xl border border-slate-800 text-xs">
            <div>
              <span className="text-slate-500 block font-medium">วันที่และเวลา</span>
              <span className="font-bold text-slate-200 text-sm">{inspection.date}</span>
            </div>
            <div>
              <span className="text-slate-500 block font-medium">ผู้ตรวจสภาพ</span>
              <span className="font-bold text-slate-200 text-sm">{inspection.staffName}</span>
            </div>
            <div>
              <span className="text-slate-500 block font-medium">รหัสพนักงาน</span>
              <span className="font-bold text-slate-200 text-sm font-mono">{inspection.staffId}</span>
            </div>
            <div>
              <span className="text-slate-500 block font-medium">อู่ประจำการ</span>
              <span className="font-bold text-slate-200 text-sm">{inspection.depot || 'อู่ไร่ขิง (กปด.16)'}</span>
            </div>
            <div>
              <span className="text-slate-500 block font-medium">สายการเดินรถ</span>
              <span className="font-bold text-indigo-400 text-sm font-mono">สาย {inspection.route}</span>
            </div>
            <div>
              <span className="text-slate-500 block font-medium">เลขข้างรถ</span>
              <span className="font-bold text-indigo-400 text-sm font-mono">{inspection.busNumber}</span>
            </div>
          </div>

          {/* Issues List if any */}
          {inspection.issues && inspection.issues.length > 0 && (
            <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-900/50">
              <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                ข้อบกพร่องที่พบ (Issues Found)
              </h4>
              <ul className="list-disc list-inside text-xs text-rose-300 space-y-1">
                {inspection.issues.map((issue, idx) => (
                  <li key={idx} className="font-medium">{issue}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Detailed Checklist Breakdown */}
          <div>
            <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">
              รายการตรวจสภาพ (Checklist Items)
            </h4>
            <div className="space-y-2">
              {Object.entries(checkItemTitles).map(([key, label]) => {
                const isItemPassed = inspection.checkItems?.[key] ?? true;
                const photoUrl = inspection.photos?.[key];
                return (
                  <div
                    key={key}
                    className="p-3 rounded-2xl border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-950/60"
                  >
                    <div className="flex items-center gap-3">
                      {isItemPassed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                      )}
                      <span className="text-xs font-medium text-slate-200">
                        {label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      {photoUrl && (
                        <a
                          href={photoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-[11px] text-indigo-400 bg-indigo-950/60 border border-indigo-700/60 px-2.5 py-1 rounded-lg hover:bg-indigo-900/60"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>ดูรูปถ่าย</span>
                        </a>
                      )}
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                          isItemPassed
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {isItemPassed ? 'ผ่าน' : 'ไม่ผ่าน'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          {inspection.notes && (
            <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
              <span className="text-xs font-bold text-slate-400 block mb-1">
                หมายเหตุเพิ่มเติม
              </span>
              <p className="text-xs text-slate-200 whitespace-pre-wrap">
                {inspection.notes}
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-900 border border-slate-800 text-slate-300 rounded-xl hover:bg-slate-800 font-semibold text-xs transition-colors cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>
          {onExportSheets && (
            <button
              onClick={() => {
                onExportSheets();
                onClose();
              }}
              className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 font-semibold text-xs flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/25 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
              <span>ส่งออกไปยัง Google Sheets</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
