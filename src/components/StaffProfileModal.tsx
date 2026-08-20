import React from 'react';
import { X, User, Shield, MapPin, Building, Phone, Mail, Award, CheckCircle } from 'lucide-react';

interface StaffProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string | null;
}

export const StaffProfileModal: React.FC<StaffProfileModalProps> = ({
  isOpen,
  onClose,
  userEmail,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl border border-slate-800 overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 text-white text-center relative border-b border-slate-800">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-20 h-20 rounded-full mx-auto overflow-hidden border-2 border-indigo-500/40 shadow-xl mb-3 bg-slate-800">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAn4HPkwvJWDpovMsu-ocCL7E_eJJB1O0nPHM5kCh6w_NPJY3oovneWT13svL1qjbWJ1PtxN_yE98MV3d0GskUfRRVNaeSpbmdb9C-HJwaAorfzQACfmwGw1z63CdOiDiDUgC-v6R_dm3hksi8A1_TGq7AV8eKVtYc-V7mga4ddit5ivlCZz9l3eNOwRKW_2wc1xsgFkuJuqhNTAVdclvXjwQTQxGCNDauQWkcFLPnQdJj3128RqhiHnQ"
              alt="Staff Profile"
              className="w-full h-full object-cover"
            />
          </div>

          <h3 className="text-xl font-bold">นายสมชาย รักดี</h3>
          <p className="text-xs text-indigo-300">เจ้าหน้าที่ตรวจสภาพและควบคุมการเดินรถ</p>
          <div className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full bg-indigo-950/60 text-indigo-300 text-xs font-mono font-bold border border-indigo-800/60">
            <span>Staff ID: 60421</span>
          </div>
        </div>

        {/* Profile Details */}
        <div className="p-6 space-y-4 text-xs">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80">
              <div className="flex items-center gap-2.5 text-slate-400">
                <Building className="w-4 h-4 text-indigo-400" />
                <span className="font-semibold">สังกัดเขตการเดินรถ</span>
              </div>
              <span className="font-bold text-white">เขตการเดินรถที่ 6 (ขสมก.)</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80">
              <div className="flex items-center gap-2.5 text-slate-400">
                <MapPin className="w-4 h-4 text-indigo-400" />
                <span className="font-semibold">อู่ประจำการหลัก</span>
              </div>
              <span className="font-bold text-white text-right">อู่ไร่ขิง (กปด.16) / อู่พุทธมณฑลสาย 3</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80">
              <div className="flex items-center gap-2.5 text-slate-400">
                <Award className="w-4 h-4 text-indigo-400" />
                <span className="font-semibold">สายที่รับผิดชอบ</span>
              </div>
              <span className="font-bold text-indigo-400">511, 145, 84, 509</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80">
              <div className="flex items-center gap-2.5 text-slate-400">
                <Mail className="w-4 h-4 text-indigo-400" />
                <span className="font-semibold">อีเมลผู้ใช้งาน</span>
              </div>
              <span className="font-medium text-slate-300 truncate max-w-[180px]">
                {userEmail || 'riskbmta.zone6@gmail.com'}
              </span>
            </div>
          </div>

          <div className="pt-2 text-center">
            <button
              onClick={onClose}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs transition-all shadow-lg shadow-indigo-600/25 cursor-pointer"
            >
              ปิดหน้าต่าง
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
