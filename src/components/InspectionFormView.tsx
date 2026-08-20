import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Camera, 
  Upload, 
  AlertCircle, 
  Check, 
  X, 
  Bus,
  MapPin,
  Calendar,
  Sparkles,
  FileSpreadsheet
} from 'lucide-react';
import type { InspectionRecord } from '../types';

interface InspectionFormViewProps {
  onSubmitInspection: (data: Omit<InspectionRecord, 'id'>) => Promise<void>;
  prefilledBusNumber?: string;
  prefilledRoute?: string;
  isGoogleConnected?: boolean;
}

export const InspectionFormView: React.FC<InspectionFormViewProps> = ({
  onSubmitInspection,
  prefilledBusNumber = '',
  prefilledRoute = '',
  isGoogleConnected = false,
}) => {
  const [staffId, setStaffId] = useState('60421');
  const [staffName, setStaffName] = useState('นายสมชาย รักดี');
  const [busNumber, setBusNumber] = useState(prefilledBusNumber || '6-50341');
  const [route, setRoute] = useState(prefilledRoute || '511');
  const [depot, setDepot] = useState('อู่ไร่ขิง (กปด.16)');
  const [dateTime, setDateTime] = useState(() => {
    const now = new Date();
    return now.toISOString().slice(0, 16);
  });
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  // Check items state
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    'body_condition': true,
    'doors_system': true,
    'lighting_system': true,
    'mirrors_wipers': true,
    'cabin_cleanliness': true,
    'air_conditioning': true,
    'bus_signage_display': true,
    'handrails_bells': true,
    'safety_equipment': true,
    'brake_tires': true,
    'staff_uniform': true,
  });

  // Attached photos per check item
  const [attachedPhotos, setAttachedPhotos] = useState<Record<string, string>>({});

  const toggleCheck = (key: string) => {
    setCheckedItems(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handlePhotoCapture = (key: string) => {
    // Create a realistic transit vehicle inspection mockup image or trigger file input
    const sampleImages: Record<string, string> = {
      'body_condition': 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80',
      'doors_system': 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80',
      'lighting_system': 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?w=600&auto=format&fit=crop&q=80',
      'mirrors_wipers': 'https://images.unsplash.com/photo-1508974239320-0a029497e820?w=600&auto=format&fit=crop&q=80',
      'cabin_cleanliness': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=600&auto=format&fit=crop&q=80',
      'air_conditioning': 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&auto=format&fit=crop&q=80',
      'bus_signage_display': 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80',
      'handrails_bells': 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80',
      'safety_equipment': 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop&q=80',
      'brake_tires': 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=600&auto=format&fit=crop&q=80',
      'staff_uniform': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80',
    };

    const photoUrl = attachedPhotos[key] ? '' : (sampleImages[key] || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80');
    setAttachedPhotos(prev => ({
      ...prev,
      [key]: photoUrl,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!busNumber.trim() || !route.trim()) {
      alert('กรุณากรอกเลขข้างรถและสายรถ');
      return;
    }

    setIsSubmitting(true);
    try {
      // Determine if passed or failed
      const allPassed = Object.values(checkedItems).every(Boolean);
      const issues: string[] = [];

      if (!checkedItems['body_condition']) issues.push('สภาพตัวถังภายนอกมีรอยเสียหาย/ชำรุด');
      if (!checkedItems['doors_system']) issues.push('ระบบประตูโดยสารหรือวาล์วฉุกเฉินขัดข้อง');
      if (!checkedItems['lighting_system']) issues.push('ระบบไฟส่องสว่าง/ไฟสัญญาณขัดข้อง');
      if (!checkedItems['mirrors_wipers']) issues.push('กระจกมองข้างหรือที่ปัดน้ำฝนชำรุด');
      if (!checkedItems['cabin_cleanliness']) issues.push('ห้องโดยสารไม่สะอาดหรือเบาะชำรุด');
      if (!checkedItems['air_conditioning']) issues.push('ระบบปรับอากาศ/พัดลมระบายอากาศไม่เย็น');
      if (!checkedItems['bus_signage_display']) issues.push('ป้ายไฟ/ป้ายบอกสายรถชำรุดหรือไม่ชัดเจน');
      if (!checkedItems['handrails_bells']) issues.push('ราวจับหลวมหรือกริ่งสัญญาณไม่ทำงาน');
      if (!checkedItems['safety_equipment']) issues.push('ถังดับเพลิงหรือค้อนทุบกระจกไม่พร้อม');
      if (!checkedItems['brake_tires']) issues.push('ระบบเบรกหรือลมยางต่ำกว่าเกณฑ์');
      if (!checkedItems['staff_uniform']) issues.push('พนักงานแต่งกายไม่ถูกระเบียบ/ไม่พร้อม');

      const thaiDate = new Date(dateTime).toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }) + ' น.';

      await onSubmitInspection({
        staffId,
        staffName: `${staffName} (ผู้ตรวจ)`,
        busNumber: busNumber.trim(),
        route: route.trim(),
        depot,
        date: thaiDate,
        timestamp: new Date(dateTime).getTime(),
        status: allPassed ? 'passed' : 'failed',
        issues,
        checkItems: checkedItems,
        photos: attachedPhotos,
        notes,
        createdAt: new Date().toISOString(),
      });

      setSubmittedSuccess(true);
      setTimeout(() => {
        setSubmittedSuccess(false);
      }, 4000);
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-8">
      {/* Header Text */}
      <div>
        <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
          แบบฟอร์มตรวจความพร้อมรถโดยสาร
        </h2>
        <p className="text-sm md:text-base text-slate-400 mt-1">
          เขตการเดินรถที่ 6 - องค์การขนส่งมวลชนกรุงเทพ (ขสมก.)
        </p>
      </div>

      {submittedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 flex items-center justify-between shadow-xl animate-in fade-in">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <p className="font-bold text-sm text-white">บันทึกผลการตรวจสภาพรถสำเร็จ!</p>
              <p className="text-xs text-emerald-300/80">
                ข้อมูลถูกซิงก์ลงในฐานข้อมูล Firestore และพร้อมส่งออกไปยัง Google Sheets
              </p>
            </div>
          </div>
          <span className="text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-full font-bold">
            บันทึกแล้ว
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Form Info Card */}
        <div className="bg-slate-900/60 rounded-3xl border border-slate-800/80 p-5 md:p-6 shadow-xl shadow-black/20">
          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-4">
            ข้อมูลการตรวจ (General Information)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5">
                รหัสพนักงานผู้ตรวจ (Staff ID)
              </label>
              <input
                type="text"
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-slate-800 bg-slate-950/70 text-slate-200 font-semibold text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5">
                ชื่อผู้ตรวจ (Inspector Name)
              </label>
              <input
                type="text"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-slate-800 bg-slate-950/70 text-slate-200 font-semibold text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5">
                เลขข้างรถ (Bus No.) *
              </label>
              <input
                type="text"
                required
                value={busNumber}
                onChange={(e) => setBusNumber(e.target.value)}
                placeholder="เช่น 6-50341, 6-50112"
                className="w-full h-12 px-4 rounded-xl border border-slate-800 bg-slate-950/70 text-white font-bold text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5">
                สายรถ (Route) *
              </label>
              <input
                type="text"
                required
                value={route}
                onChange={(e) => setRoute(e.target.value)}
                placeholder="เช่น 511, 145, 84, 509"
                className="w-full h-12 px-4 rounded-xl border border-slate-800 bg-slate-950/70 text-white font-bold text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5">
                อู่ / สถานที่ตรวจ (Depot)
              </label>
              <select
                value={depot}
                onChange={(e) => setDepot(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-slate-800 bg-slate-950/70 text-slate-200 font-medium text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="อู่ไร่ขิง (กปด.16)" className="bg-slate-900">อู่ไร่ขิง (กปด.16)</option>
                <option value="อู่พุทธมณฑลสาย 3 (กปด.26,36)" className="bg-slate-900">อู่พุทธมณฑลสาย 3 (กปด.26,36)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5">
                วันที่และเวลา (Date/Time)
              </label>
              <input
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-slate-800 bg-slate-950/70 text-slate-200 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Checklist Section 1: ตัวรถและอุปกรณ์ */}
        <div className="bg-slate-900/60 rounded-3xl border border-slate-800/80 overflow-hidden shadow-xl shadow-black/20">
          <div className="px-5 py-3.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-indigo-400">
              1. ตัวรถและอุปกรณ์ (Vehicle Body & Equipment)
            </h3>
            <span className="text-xs text-slate-500 font-medium">8 รายการ</span>
          </div>

          <div className="divide-y divide-slate-800/80">
            {/* Item 1.1: Body Condition */}
            <div className="p-4 hover:bg-slate-850/40 transition-colors flex items-center justify-between gap-4">
              <label className="flex items-center gap-3.5 cursor-pointer flex-1 select-none">
                <input
                  type="checkbox"
                  checked={checkedItems['body_condition']}
                  onChange={() => toggleCheck('body_condition')}
                  className="w-5 h-5 rounded-md border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-200">
                  1.1 สภาพตัวถังภายนอกและสีรถ (ไม่มีรอยเฉี่ยวชนหนัก, รอยแตกร้าว, สภาพสีเรียบร้อย)
                </span>
              </label>
              <button
                type="button"
                onClick={() => handlePhotoCapture('body_condition')}
                title="ถ่ายรูป/แนบรูปภาพ"
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                  attachedPhotos['body_condition']
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            {attachedPhotos['body_condition'] && (
              <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800 flex items-center gap-3">
                <img
                  src={attachedPhotos['body_condition']}
                  alt="Body Inspection"
                  className="w-16 h-12 object-cover rounded-lg border border-slate-700"
                />
                <span className="text-xs text-emerald-400 font-medium">แนบรูปถ่ายตัวถังแล้ว</span>
              </div>
            )}

            {/* Item 1.2: Doors & Emergency Valves */}
            <div className="p-4 hover:bg-slate-850/40 transition-colors flex items-center justify-between gap-4">
              <label className="flex items-center gap-3.5 cursor-pointer flex-1 select-none">
                <input
                  type="checkbox"
                  checked={checkedItems['doors_system']}
                  onChange={() => toggleCheck('doors_system')}
                  className="w-5 h-5 rounded-md border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-200">
                  1.2 ประตูโดยสาร ประตูฉุกเฉิน และวาล์วปลดล็อกลมฉุกเฉิน (เปิด-ปิดแนบสนิท ระบบลมไม่รั่ว)
                </span>
              </label>
              <button
                type="button"
                onClick={() => handlePhotoCapture('doors_system')}
                title="ถ่ายรูป/แนบรูปภาพ"
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                  attachedPhotos['doors_system']
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            {attachedPhotos['doors_system'] && (
              <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800 flex items-center gap-3">
                <img
                  src={attachedPhotos['doors_system']}
                  alt="Doors System"
                  className="w-16 h-12 object-cover rounded-lg border border-slate-700"
                />
                <span className="text-xs text-emerald-400 font-medium">แนบรูปถ่ายประตูโดยสารแล้ว</span>
              </div>
            )}

            {/* Item 1.3: Lighting System */}
            <div className="p-4 hover:bg-slate-850/40 transition-colors flex items-center justify-between gap-4">
              <label className="flex items-center gap-3.5 cursor-pointer flex-1 select-none">
                <input
                  type="checkbox"
                  checked={checkedItems['lighting_system']}
                  onChange={() => toggleCheck('lighting_system')}
                  className="w-5 h-5 rounded-md border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-200">
                  1.3 ระบบไฟส่องสว่างและไฟสัญญาณ (ไฟหน้าสูง-ต่ำ, ไฟท้าย, ไฟเบรก, ไฟเลี้ยว, ไฟฉุกเฉิน)
                </span>
              </label>
              <button
                type="button"
                onClick={() => handlePhotoCapture('lighting_system')}
                title="ถ่ายรูป/แนบรูปภาพ"
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                  attachedPhotos['lighting_system']
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            {attachedPhotos['lighting_system'] && (
              <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800 flex items-center gap-3">
                <img
                  src={attachedPhotos['lighting_system']}
                  alt="Lighting System"
                  className="w-16 h-12 object-cover rounded-lg border border-slate-700"
                />
                <span className="text-xs text-emerald-400 font-medium">แนบรูปถ่ายระบบไฟส่องสว่างแล้ว</span>
              </div>
            )}

            {/* Item 1.4: Mirrors & Wipers */}
            <div className="p-4 hover:bg-slate-850/40 transition-colors flex items-center justify-between gap-4">
              <label className="flex items-center gap-3.5 cursor-pointer flex-1 select-none">
                <input
                  type="checkbox"
                  checked={checkedItems['mirrors_wipers']}
                  onChange={() => toggleCheck('mirrors_wipers')}
                  className="w-5 h-5 rounded-md border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-200">
                  1.4 กระจกมองข้าง กระจกมองหลัง/ผู้โดยสาร และที่ปัดน้ำฝน/ระบบน้ำฉีดล้างกระจก
                </span>
              </label>
              <button
                type="button"
                onClick={() => handlePhotoCapture('mirrors_wipers')}
                title="ถ่ายรูป/แนบรูปภาพ"
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                  attachedPhotos['mirrors_wipers']
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            {attachedPhotos['mirrors_wipers'] && (
              <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800 flex items-center gap-3">
                <img
                  src={attachedPhotos['mirrors_wipers']}
                  alt="Mirrors & Wipers"
                  className="w-16 h-12 object-cover rounded-lg border border-slate-700"
                />
                <span className="text-xs text-emerald-400 font-medium">แนบรูปถ่ายกระจก/ที่ปัดน้ำฝนแล้ว</span>
              </div>
            )}

            {/* Item 1.5: Cabin & Seats */}
            <div className="p-4 hover:bg-slate-850/40 transition-colors flex items-center justify-between gap-4">
              <label className="flex items-center gap-3.5 cursor-pointer flex-1 select-none">
                <input
                  type="checkbox"
                  checked={checkedItems['cabin_cleanliness']}
                  onChange={() => toggleCheck('cabin_cleanliness')}
                  className="w-5 h-5 rounded-md border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-200">
                  1.5 ความสะอาดห้องโดยสาร ทางเดิน พื้นรถ และสภาพเบาะที่นั่งผู้โดยสาร (ไม่ชำรุด ไม่มีขยะ)
                </span>
              </label>
              <button
                type="button"
                onClick={() => handlePhotoCapture('cabin_cleanliness')}
                title="ถ่ายรูป/แนบรูปภาพ"
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                  attachedPhotos['cabin_cleanliness']
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            {attachedPhotos['cabin_cleanliness'] && (
              <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800 flex items-center gap-3">
                <img
                  src={attachedPhotos['cabin_cleanliness']}
                  alt="Cabin"
                  className="w-16 h-12 object-cover rounded-lg border border-slate-700"
                />
                <span className="text-xs text-emerald-400 font-medium">แนบรูปถ่ายห้องโดยสารแล้ว</span>
              </div>
            )}

            {/* Item 1.6: Air Conditioning & Ventilation */}
            <div className="p-4 hover:bg-slate-850/40 transition-colors flex items-center justify-between gap-4">
              <label className="flex items-center gap-3.5 cursor-pointer flex-1 select-none">
                <input
                  type="checkbox"
                  checked={checkedItems['air_conditioning']}
                  onChange={() => toggleCheck('air_conditioning')}
                  className="w-5 h-5 rounded-md border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-200">
                  1.6 ระบบปรับอากาศ พัดลมระบายอากาศ และช่องเปิดระบายอากาศฉุกเฉินบนหลังคา (Roof Hatch)
                </span>
              </label>
              <button
                type="button"
                onClick={() => handlePhotoCapture('air_conditioning')}
                title="ถ่ายรูป/แนบรูปภาพ"
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                  attachedPhotos['air_conditioning']
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            {attachedPhotos['air_conditioning'] && (
              <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800 flex items-center gap-3">
                <img
                  src={attachedPhotos['air_conditioning']}
                  alt="Air Conditioning"
                  className="w-16 h-12 object-cover rounded-lg border border-slate-700"
                />
                <span className="text-xs text-emerald-400 font-medium">แนบรูปถ่ายระบบปรับอากาศแล้ว</span>
              </div>
            )}

            {/* Item 1.7: Bus Signage & LED Destination Displays */}
            <div className="p-4 hover:bg-slate-850/40 transition-colors flex items-center justify-between gap-4">
              <label className="flex items-center gap-3.5 cursor-pointer flex-1 select-none">
                <input
                  type="checkbox"
                  checked={checkedItems['bus_signage_display']}
                  onChange={() => toggleCheck('bus_signage_display')}
                  className="w-5 h-5 rounded-md border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-200">
                  1.7 ป้ายบอกเส้นทางและป้ายไฟ LED แสดงเลขสายรถ-ปลายทาง (หน้ารถ, ข้างรถ, ท้ายรถ)
                </span>
              </label>
              <button
                type="button"
                onClick={() => handlePhotoCapture('bus_signage_display')}
                title="ถ่ายรูป/แนบรูปภาพ"
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                  attachedPhotos['bus_signage_display']
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            {attachedPhotos['bus_signage_display'] && (
              <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800 flex items-center gap-3">
                <img
                  src={attachedPhotos['bus_signage_display']}
                  alt="Signage Display"
                  className="w-16 h-12 object-cover rounded-lg border border-slate-700"
                />
                <span className="text-xs text-emerald-400 font-medium">แนบรูปถ่ายป้ายบอกสายแล้ว</span>
              </div>
            )}

            {/* Item 1.8: Handrails & Stop Bells */}
            <div className="p-4 hover:bg-slate-850/40 transition-colors flex items-center justify-between gap-4">
              <label className="flex items-center gap-3.5 cursor-pointer flex-1 select-none">
                <input
                  type="checkbox"
                  checked={checkedItems['handrails_bells']}
                  onChange={() => toggleCheck('handrails_bells')}
                  className="w-5 h-5 rounded-md border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-200">
                  1.8 ราวจับ ห่วงยึดเกาะ และปุ่มกริ่งสัญญาณหยุดรถ (ยึดแน่นหนา กดติดทุกจุด เสียงสัญญาณชัดเจน)
                </span>
              </label>
              <button
                type="button"
                onClick={() => handlePhotoCapture('handrails_bells')}
                title="ถ่ายรูป/แนบรูปภาพ"
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                  attachedPhotos['handrails_bells']
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            {attachedPhotos['handrails_bells'] && (
              <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800 flex items-center gap-3">
                <img
                  src={attachedPhotos['handrails_bells']}
                  alt="Handrails & Bells"
                  className="w-16 h-12 object-cover rounded-lg border border-slate-700"
                />
                <span className="text-xs text-emerald-400 font-medium">แนบรูปถ่ายราวจับ/กริ่งแล้ว</span>
              </div>
            )}
          </div>
        </div>

        {/* Checklist Section 2: ระบบความปลอดภัย */}
        <div className="bg-slate-900/60 rounded-3xl border border-slate-800/80 overflow-hidden shadow-xl shadow-black/20">
          <div className="px-5 py-3.5 bg-slate-950/80 border-b border-slate-800">
            <h3 className="text-sm font-bold text-indigo-400">
              2. ระบบความปลอดภัย (Safety & Brake Systems)
            </h3>
          </div>

          <div className="divide-y divide-slate-800/80">
            {/* Item 2.1 */}
            <div className="p-4 hover:bg-slate-850/40 transition-colors flex items-center justify-between gap-4">
              <label className="flex items-center gap-3.5 cursor-pointer flex-1 select-none">
                <input
                  type="checkbox"
                  checked={checkedItems['safety_equipment']}
                  onChange={() => toggleCheck('safety_equipment')}
                  className="w-5 h-5 rounded-md border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-200">
                  ถังดับเพลิงและค้อนทุบกระจกพร้อมใช้งาน (ตรวจเกจวัดแรงดัน)
                </span>
              </label>
              <button
                type="button"
                onClick={() => handlePhotoCapture('safety_equipment')}
                title="ถ่ายรูป/แนบรูปภาพ"
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                  attachedPhotos['safety_equipment']
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            {/* Item 2.2 */}
            <div className="p-4 hover:bg-slate-850/40 transition-colors flex items-center justify-between gap-4">
              <label className="flex items-center gap-3.5 cursor-pointer flex-1 select-none">
                <input
                  type="checkbox"
                  checked={checkedItems['brake_tires']}
                  onChange={() => toggleCheck('brake_tires')}
                  className="w-5 h-5 rounded-md border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-200">
                  ระบบเบรกและลมยางอยู่ในเกณฑ์มาตรฐาน (แรงดันลมปกติ ไม่มีการรั่วซึม)
                </span>
              </label>
              <button
                type="button"
                onClick={() => handlePhotoCapture('brake_tires')}
                title="ถ่ายรูป/แนบรูปภาพ"
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                  attachedPhotos['brake_tires']
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Checklist Section 3: ความพร้อมพนักงาน */}
        <div className="bg-slate-900/60 rounded-3xl border border-slate-800/80 overflow-hidden shadow-xl shadow-black/20">
          <div className="px-5 py-3.5 bg-slate-950/80 border-b border-slate-800">
            <h3 className="text-sm font-bold text-indigo-400">
              3. ความพร้อมพนักงาน (Staff Readiness)
            </h3>
          </div>

          <div className="divide-y divide-slate-800/80">
            <div className="p-4 hover:bg-slate-850/40 transition-colors flex items-center justify-between gap-4">
              <label className="flex items-center gap-3.5 cursor-pointer flex-1 select-none">
                <input
                  type="checkbox"
                  checked={checkedItems['staff_uniform']}
                  onChange={() => toggleCheck('staff_uniform')}
                  className="w-5 h-5 rounded-md border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-200">
                  แต่งกายถูกระเบียบและพร้อมปฏิบัติหน้าที่ (ใบอนุญาตขับขี่พร้อม)
                </span>
              </label>
              <button
                type="button"
                onClick={() => handlePhotoCapture('staff_uniform')}
                title="ถ่ายรูป/แนบรูปภาพ"
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                  attachedPhotos['staff_uniform']
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Notes Textarea */}
        <div className="bg-slate-900/60 rounded-3xl border border-slate-800/80 p-5 shadow-xl shadow-black/20">
          <label className="block text-xs font-bold text-slate-400 mb-2">
            บันทึกหมายเหตุเพิ่มเติม / ข้อสังเกตช่าง
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="ระบุข้อสังเกตเพิ่มเติม เช่น ยางมีรอยสึกเล็กน้อย, แอร์เย็นช้า..."
            className="w-full p-3.5 rounded-xl border border-slate-800 bg-slate-950/70 text-sm text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-14 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white rounded-2xl font-bold text-base transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-indigo-600/25 cursor-pointer disabled:opacity-50"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>{isSubmitting ? 'กำลังบันทึกข้อมูล...' : 'ยืนยันการตรวจสภาพรถ'}</span>
        </button>
      </form>
    </div>
  );
};
