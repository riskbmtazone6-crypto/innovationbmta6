import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Car, 
  Wrench, 
  HeartPulse, 
  Flame, 
  Send, 
  PhoneCall, 
  CheckCircle2, 
  MapPin,
  Bus,
  Clock
} from 'lucide-react';
import type { EmergencyReport } from '../types';

interface EmergencyViewProps {
  onSubmitEmergency: (data: Omit<EmergencyReport, 'id'>) => Promise<void>;
  emergencies: EmergencyReport[];
}

export const EmergencyView: React.FC<EmergencyViewProps> = ({
  onSubmitEmergency,
  emergencies,
}) => {
  const [selectedType, setSelectedType] = useState<'accident' | 'breakdown' | 'illness' | 'fire'>('breakdown');
  const [busNumber, setBusNumber] = useState('6-50112');
  const [route, setRoute] = useState('509');
  const [location, setLocation] = useState('แยกลาดพร้าว มุ่งหน้าหมอชิต 2');
  const [details, setDetails] = useState('');
  const [staffId, setStaffId] = useState('60421');
  const [staffName, setStaffName] = useState('นายสมชาย รักดี');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  const emergencyTypes = [
    {
      id: 'accident' as const,
      label: 'อุบัติเหตุ',
      icon: Car,
      color: 'hover:border-rose-500 hover:bg-rose-950/20',
      activeColor: 'border-rose-500 bg-rose-950/40 ring-1 ring-rose-500/50',
    },
    {
      id: 'breakdown' as const,
      label: 'รถเสีย',
      icon: Wrench,
      color: 'hover:border-amber-500 hover:bg-amber-950/20',
      activeColor: 'border-amber-500 bg-amber-950/40 ring-1 ring-amber-500/50',
    },
    {
      id: 'illness' as const,
      label: 'เจ็บป่วย',
      icon: HeartPulse,
      color: 'hover:border-indigo-500 hover:bg-indigo-950/20',
      activeColor: 'border-indigo-500 bg-indigo-950/40 ring-1 ring-indigo-500/50',
    },
    {
      id: 'fire' as const,
      label: 'ไฟไหม้',
      icon: Flame,
      color: 'hover:border-orange-500 hover:bg-orange-950/20',
      activeColor: 'border-orange-500 bg-orange-950/40 ring-1 ring-orange-500/50',
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const typeObj = emergencyTypes.find(t => t.id === selectedType);
      const thaiTime = new Date().toLocaleDateString('th-TH', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }) + ' น.';

      await onSubmitEmergency({
        type: selectedType,
        typeLabel: typeObj?.label || 'รถเสีย',
        details: details.trim() || `แจ้งเหตุ${typeObj?.label} รถเลขข้าง ${busNumber}`,
        reportedBy: staffName,
        staffId,
        busNumber,
        route,
        location,
        timestamp: thaiTime,
        createdAt: Date.now(),
        status: 'in_progress',
      });

      setReportSuccess(true);
      setDetails('');
      setTimeout(() => setReportSuccess(false), 5000);
    } catch (error) {
      console.error(error);
      alert('ไม่สามารถส่งรายงานฉุกเฉินได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl md:text-3xl font-extrabold text-rose-400 flex items-center justify-center gap-2">
          <AlertTriangle className="w-8 h-8 text-rose-500 animate-pulse" />
          <span>แจ้งเหตุฉุกเฉิน</span>
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          โปรดเลือกประเภทเหตุการณ์ที่เกิดขึ้นเพื่อแจ้งศูนย์สั่งการ
        </p>
      </div>

      {reportSuccess && (
        <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-800 text-rose-300 flex items-center justify-between shadow-xl animate-in fade-in">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-rose-400 shrink-0" />
            <div>
              <p className="font-bold text-sm text-white">ส่งรายงานเหตุฉุกเฉินไปยังศูนย์ควบคุมแล้ว!</p>
              <p className="text-xs text-rose-300/80">
                เจ้าหน้าที่ศูนย์สั่งการกำลังประสานงานและส่งรถซ่อมบำรุง
              </p>
            </div>
          </div>
          <span className="text-xs bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2.5 py-1 rounded-full font-bold">
            แจ้งแล้ว
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Emergency Types Grid */}
        <div className="grid grid-cols-2 gap-4">
          {emergencyTypes.map((type) => {
            const Icon = type.icon;
            const isSelected = selectedType === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => setSelectedType(type.id)}
                className={`bg-slate-900/60 border rounded-3xl p-5 flex flex-col items-center justify-center gap-3 transition-all duration-200 active:scale-95 cursor-pointer shadow-xl shadow-black/20 ${
                  isSelected
                    ? `${type.activeColor} shadow-md shadow-rose-950/50`
                    : `border-slate-800/80 text-slate-400 ${type.color}`
                }`}
              >
                <div
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${
                    isSelected ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  <Icon className="w-8 h-8" />
                </div>
                <span className={`font-bold text-sm ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                  {type.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bus & Location details */}
        <div className="bg-slate-900/60 p-5 rounded-3xl border border-slate-800/80 space-y-4 shadow-xl shadow-black/20">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">
                เลขข้างรถ (Bus No.)
              </label>
              <input
                type="text"
                value={busNumber}
                onChange={(e) => setBusNumber(e.target.value)}
                required
                className="w-full h-11 px-3 rounded-xl border border-slate-800 bg-slate-950/70 text-white font-bold text-sm outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">
                สายรถ (Route)
              </label>
              <input
                type="text"
                value={route}
                onChange={(e) => setRoute(e.target.value)}
                required
                className="w-full h-11 px-3 rounded-xl border border-slate-800 bg-slate-950/70 text-white font-bold text-sm outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">
              สถานที่เกิดเหตุ / จุดจอดรถ
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="เช่น แยกลาดพร้าว, ป้ายรถเมล์ BTS หมอชิต"
                className="w-full h-11 pl-9 pr-3 rounded-xl border border-slate-800 bg-slate-950/70 text-slate-200 text-xs md:text-sm outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
              />
            </div>
          </div>
        </div>

        {/* Details Input */}
        <div className="flex flex-col gap-2">
          <label htmlFor="details" className="text-xs font-bold text-slate-300">
            รายละเอียดเพิ่มเติม (ตัวเลือก)
          </label>
          <textarea
            id="details"
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="ระบุรายละเอียดสั้นๆ เช่น เครื่องยนต์ดับกลางทาง, ยางระเบิด..."
            className="w-full bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 text-sm text-white focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none resize-none shadow-xl shadow-black/20 placeholder-slate-500"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-14 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all duration-200 shadow-lg shadow-rose-600/30 active:scale-[0.98] cursor-pointer disabled:opacity-50"
        >
          <Send className="w-5 h-5" />
          <span>{isSubmitting ? 'กำลังส่งรายงาน...' : 'ส่งรายงานฉุกเฉิน'}</span>
        </button>
      </form>

      {/* Call Center Button */}
      <div className="pt-4 border-t border-slate-800/80 text-center space-y-2.5">
        <p className="text-xs font-medium text-slate-400">
          หรือโทรสายด่วนศูนย์ควบคุมการเดินรถ
        </p>
        <a
          href="tel:1348"
          className="inline-flex items-center justify-center gap-2 w-full h-12 bg-slate-900 border border-slate-800 text-white font-bold text-sm rounded-2xl hover:bg-slate-800 transition-colors shadow-lg"
        >
          <PhoneCall className="w-5 h-5 text-emerald-400" />
          <span>โทร 1348 (ศูนย์บริการลูกค้า ขสมก.)</span>
        </a>
      </div>

      {/* Recent Emergencies Feed */}
      {emergencies.length > 0 && (
        <div className="mt-6 pt-4 border-t border-slate-800/80">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
            รายการแจ้งเหตุล่าสุดในระบบ ({emergencies.length})
          </h4>
          <div className="space-y-2.5">
            {emergencies.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex items-start justify-between gap-3 shadow-md"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-bold border border-rose-500/30">
                      {item.typeLabel}
                    </span>
                    <span className="font-bold text-xs text-white">
                      รถเลขข้าง {item.busNumber} (สาย {item.route || '511'})
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 line-clamp-1">{item.details}</p>
                  <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {item.timestamp} • ผู้แจ้ง: {item.reportedBy}
                  </p>
                </div>
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold shrink-0 ${
                  item.status === 'resolved'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
                }`}>
                  {item.status === 'resolved' ? 'แก้ไขแล้ว' : 'กำลังดำเนินการ'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
