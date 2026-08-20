export interface CheckItem {
  id: string;
  label: string;
  checked: boolean;
  photoUrl?: string;
  category: 'vehicle' | 'safety' | 'staff';
}

export interface InspectionRecord {
  id: string;
  staffId: string;
  staffName: string;
  busNumber: string;
  route: string;
  depot: string;
  date: string;
  timestamp: number;
  status: 'passed' | 'failed';
  issues: string[];
  checkItems: Record<string, boolean>;
  photos?: Record<string, string>;
  notes?: string;
  createdAt: string;
}

export interface ScheduleItem {
  id: string;
  staffId: string;
  staffName: string;
  date: string; // YYYY-MM-DD
  dayLabel: string; // 'จ.', 'อ.', 'พ.', etc.
  dayNumber: number; // 16, 17, 18
  shiftName: string; // 'กะเช้า (ปกติ)', 'กะเสริม (โอที)'
  shiftType: 'morning' | 'evening' | 'ot';
  shiftTime: string; // '04:30 - 12:30 น.'
  route: string; // '145'
  routeName: string; // 'ปากน้ำ - หมอชิต 2'
  busNumber: string; // '3-40112'
  busType: string; // 'รถปรับอากาศ (ยูโรทู)'
  status: 'active' | 'upcoming' | 'completed';
}

export interface EmergencyReport {
  id: string;
  type: 'accident' | 'breakdown' | 'illness' | 'fire';
  typeLabel: string;
  details: string;
  reportedBy: string;
  staffId: string;
  busNumber: string;
  route?: string;
  location?: string;
  timestamp: string;
  createdAt: number;
  status: 'reported' | 'in_progress' | 'resolved';
}

export interface DashboardStats {
  todayInspections: number;
  todayInspectionsDiff: string;
  passRate: number;
  passRateDiff: string;
  readyBuses: number;
  totalBuses: number;
  emergencyCount: number;
  emergencySummary: string;
  busStatus: {
    ready: number;
    pending: number;
    repair: number;
  };
  weeklyStats: Array<{
    day: string;
    passed: number;
    issues: number;
    isCurrent?: boolean;
  }>;
}

export type TabType = 'inspections' | 'reports' | 'schedule' | 'emergency' | 'dashboard';
