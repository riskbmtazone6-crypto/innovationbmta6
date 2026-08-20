import React, { useState, useEffect } from 'react';
import { 
  X, 
  FileSpreadsheet, 
  HardDrive, 
  ExternalLink, 
  CheckCircle2, 
  RefreshCw, 
  LogIn, 
  LogOut,
  ShieldCheck,
  Cloud,
  FileText
} from 'lucide-react';
import { 
  exportToGoogleSheets, 
  exportReportToGoogleDrive, 
  requestGoogleAccessToken,
  getStoredGoogleToken,
  clearGoogleToken
} from '../lib/googleWorkspace';
import type { InspectionRecord, EmergencyReport } from '../types';

interface GoogleSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  inspections: InspectionRecord[];
  emergencies: EmergencyReport[];
  isGoogleConnected: boolean;
  setIsGoogleConnected: (connected: boolean) => void;
}

export const GoogleSyncModal: React.FC<GoogleSyncModalProps> = ({
  isOpen,
  onClose,
  inspections,
  emergencies,
  isGoogleConnected,
  setIsGoogleConnected,
}) => {
  const [isExportingSheets, setIsExportingSheets] = useState(false);
  const [isExportingDrive, setIsExportingDrive] = useState(false);
  const [sheetUrl, setSheetUrl] = useState<string | null>(null);
  const [driveFileUrl, setDriveFileUrl] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const savedSheet = localStorage.getItem('bmta_last_synced_sheet');
    const savedDrive = localStorage.getItem('bmta_last_drive_file');
    const savedTime = localStorage.getItem('bmta_last_synced_time');
    if (savedSheet) setSheetUrl(savedSheet);
    if (savedDrive) setDriveFileUrl(savedDrive);
    if (savedTime) {
      setLastSyncTime(new Date(savedTime).toLocaleTimeString('th-TH'));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConnectGoogle = async () => {
    try {
      setStatusMessage('กำลังเชื่อมต่อบัญชี Google...');
      const token = await requestGoogleAccessToken();
      if (token) {
        setIsGoogleConnected(true);
        setStatusMessage('เชื่อมต่อ Google Drive & Sheets สำเร็จ!');
      }
    } catch (err: any) {
      console.error(err);
      setStatusMessage('การเชื่อมต่อล้มเหลว หรือถูกยกเลิก');
    }
  };

  const handleDisconnect = () => {
    clearGoogleToken();
    setIsGoogleConnected(false);
    setStatusMessage('ตัดการเชื่อมต่อบัญชี Google แล้ว');
  };

  const handleExportSheets = async () => {
    setIsExportingSheets(true);
    setStatusMessage('กำลังสร้าง Google Sheet และบันทึกข้อมูล...');
    try {
      const result = await exportToGoogleSheets(inspections, emergencies);
      setSheetUrl(result.spreadsheetUrl);
      setLastSyncTime(new Date().toLocaleTimeString('th-TH'));
      setIsGoogleConnected(true);
      setStatusMessage('ส่งออกข้อมูลไปยัง Google Sheets สำเร็จเรียบร้อย!');
    } catch (err: any) {
      console.error(err);
      setStatusMessage(`เกิดข้อผิดพลาดในการส่งออก Sheets: ${err.message || err}`);
    } finally {
      setIsExportingSheets(false);
    }
  };

  const handleExportDrive = async () => {
    setIsExportingDrive(true);
    setStatusMessage('กำลังจัดทำเอกสารและอัปโหลดขึ้น Google Drive...');
    try {
      const thaiDate = new Date().toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      const reportHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>รายงานผลการตรวจสภาพรถ ขสมก. เขต 6 - ${thaiDate}</title>
          <style>
            body { font-family: 'Noto Sans Thai', sans-serif; padding: 24px; color: #171c1f; }
            h1 { color: #003366; border-bottom: 2px solid #003366; padding-bottom: 8px; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
            th { background: #003366; color: #fff; padding: 8px; text-align: left; }
            td { border: 1px solid #dfe3e7; padding: 8px; }
            .passed { color: #35ae7f; font-weight: bold; }
            .failed { color: #ba1a1a; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>BMTA Zone 6 Management - สรุปรายงานการตรวจสภาพรถประจำวัน</h1>
          <p><strong>ประจำวันที่:</strong> ${thaiDate}</p>
          <p><strong>จำนวนรถที่ตรวจทั้งหมด:</strong> ${inspections.length} คัน</p>
          <table>
            <thead>
              <tr>
                <th>เลขข้างรถ</th>
                <th>สาย</th>
                <th>อู่</th>
                <th>สถานะ</th>
                <th>ผู้ตรวจ</th>
                <th>เวลา</th>
                <th>ข้อบกพร่อง</th>
              </tr>
            </thead>
            <tbody>
              ${inspections.map(i => `
                <tr>
                  <td><strong>${i.busNumber}</strong></td>
                  <td>${i.route}</td>
                  <td>${i.depot || '-'}</td>
                  <td class="${i.status}">${i.status === 'passed' ? 'ผ่าน' : 'ไม่ผ่าน'}</td>
                  <td>${i.staffName}</td>
                  <td>${i.date}</td>
                  <td>${i.issues.join(', ') || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
        </html>
      `;

      const result = await exportReportToGoogleDrive(
        `BMTA_Zone6_Inspection_Report_${new Date().toISOString().slice(0, 10)}`,
        reportHtml
      );

      setDriveFileUrl(result.webViewLink);
      setIsGoogleConnected(true);
      setStatusMessage('อัปโหลดไฟล์รายงานไปยัง Google Drive สำเร็จเรียบร้อย!');
    } catch (err: any) {
      console.error(err);
      setStatusMessage(`เกิดข้อผิดพลาดในการอัปโหลด Drive: ${err.message || err}`);
    } finally {
      setIsExportingDrive(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="p-6 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
              <FileSpreadsheet className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Google Workspace Integration</h3>
              <p className="text-xs text-slate-400">
                เชื่อมต่อและซิงก์ข้อมูลกับ Google Drive & Google Sheets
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

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Status Alert */}
          {statusMessage && (
            <div className="p-3.5 rounded-2xl bg-indigo-950/60 border border-indigo-800/80 text-xs text-indigo-300 flex items-center gap-2 animate-in fade-in font-medium">
              <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Connection Status Box */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${isGoogleConnected ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' : 'bg-amber-400'}`} />
              <div>
                <p className="text-sm font-bold text-white">
                  สถานะการเชื่อมต่อ Google
                </p>
                <p className="text-xs text-slate-400">
                  {isGoogleConnected ? 'พร้อมซิงก์ Google Drive & Sheets' : 'ยังไม่ได้เชื่อมต่อ Google Account'}
                </p>
              </div>
            </div>

            {isGoogleConnected ? (
              <button
                onClick={handleDisconnect}
                className="px-3 py-1.5 rounded-xl border border-rose-800/60 bg-rose-950/40 text-rose-300 text-xs font-semibold hover:bg-rose-900/60 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>ยกเลิก</span>
              </button>
            ) : (
              <button
                onClick={handleConnectGoogle}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/25 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>เชื่อมต่อทันที</span>
              </button>
            )}
          </div>

          {/* Actions Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Action 1: Google Sheets */}
            <div className="p-4 rounded-2xl border border-slate-800 bg-slate-950/60 flex flex-col justify-between space-y-4 shadow-md">
              <div>
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm mb-1">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                  <span>Google Sheets Log</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  สร้างสเปรดชีตสรุปประวัติการตรวจสภาพรถ {inspections.length} รายการ และเหตุฉุกเฉิน {emergencies.length} รายการ
                </p>
              </div>

              <div className="space-y-2">
                <button
                  onClick={handleExportSheets}
                  disabled={isExportingSheets}
                  className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/25 cursor-pointer disabled:opacity-50"
                >
                  {isExportingSheets ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileSpreadsheet className="w-4 h-4" />
                  )}
                  <span>{isExportingSheets ? 'กำลังส่งออก...' : 'ส่งออกไปยัง Google Sheets'}</span>
                </button>

                {sheetUrl && (
                  <a
                    href={sheetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 px-3 rounded-xl border border-slate-800 bg-slate-900 text-emerald-400 font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-800 transition-colors"
                  >
                    <span>เปิด Google Sheet</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Action 2: Google Drive */}
            <div className="p-4 rounded-2xl border border-slate-800 bg-slate-950/60 flex flex-col justify-between space-y-4 shadow-md">
              <div>
                <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm mb-1">
                  <HardDrive className="w-5 h-5 text-indigo-400" />
                  <span>Google Drive Report</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  บันทึกไฟล์รายงานสรุปผลการปฏิบัติงานรายวันฉบับสมบูรณ์ไปยังโฟลเดอร์ Google Drive
                </p>
              </div>

              <div className="space-y-2">
                <button
                  onClick={handleExportDrive}
                  disabled={isExportingDrive}
                  className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/25 cursor-pointer disabled:opacity-50"
                >
                  {isExportingDrive ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileText className="w-4 h-4" />
                  )}
                  <span>{isExportingDrive ? 'กำลังอัปโหลด...' : 'อัปโหลดไปยัง Google Drive'}</span>
                </button>

                {driveFileUrl && (
                  <a
                    href={driveFileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 px-3 rounded-xl border border-slate-800 bg-slate-900 text-indigo-400 font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-800 transition-colors"
                  >
                    <span>เปิดไฟล์ใน Google Drive</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            {lastSyncTime ? `ซิงก์ล่าสุดเมื่อ ${lastSyncTime}` : 'ยังไม่มีการซิงก์ในเซสชันนี้'}
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 border border-slate-800 text-slate-300 rounded-xl hover:bg-slate-800 font-bold text-xs cursor-pointer"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};
