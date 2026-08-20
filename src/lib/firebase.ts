import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  addDoc, 
  setDoc,
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  Timestamp 
} from 'firebase/firestore';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import type { InspectionRecord, ScheduleItem, EmergencyReport } from '../types';
import firebaseConfig from '../../firebase-applet-config.json';

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('https://www.googleapis.com/auth/drive.file');
googleProvider.addScope('https://www.googleapis.com/auth/spreadsheets');

// Initial seed data matching the BMTA Zone 6 screenshots
export const INITIAL_INSPECTIONS: Omit<InspectionRecord, 'id'>[] = [
  {
    staffId: '60421',
    staffName: 'นายสมชาย รักดี (ผู้ตรวจ)',
    busNumber: '6-50341',
    route: '511',
    depot: 'อู่ไร่ขิง (กปด.16)',
    date: '24 ตุลาคม 2566, 08:30 น.',
    timestamp: Date.now() - 1000 * 60 * 60 * 2,
    status: 'passed',
    issues: [],
    checkItems: {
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
    },
    notes: 'ตรวจความพร้อมรอบเช้าเรียบร้อย พร้อมออกให้บริการ',
    createdAt: new Date().toISOString()
  },
  {
    staffId: '60388',
    staffName: 'นายวิชัย ใจตรง (ผู้ตรวจ)',
    busNumber: '6-50112',
    route: '509',
    depot: 'อู่พุทธมณฑลสาย 3 (กปด.26,36)',
    date: '24 ตุลาคม 2566, 07:45 น.',
    timestamp: Date.now() - 1000 * 60 * 60 * 3,
    status: 'failed',
    issues: ['ระบบเบรกมีปัญหา', 'แรงดันลมเบรกลดลงผิดปกติ'],
    checkItems: {
      'body_condition': true,
      'doors_system': true,
      'lighting_system': true,
      'mirrors_wipers': true,
      'cabin_cleanliness': true,
      'air_conditioning': true,
      'bus_signage_display': true,
      'handrails_bells': true,
      'safety_equipment': true,
      'brake_tires': false,
      'staff_uniform': true,
    },
    notes: 'ส่งเข้าช่องซ่อมบำรุงด่วน แรงดันลมเบรกลดลง',
    createdAt: new Date().toISOString()
  },
  {
    staffId: '60512',
    staffName: 'น.ส.อารีย์ ดีพร้อม (ผู้ตรวจ)',
    busNumber: '6-50228',
    route: '84',
    depot: 'อู่ไร่ขิง (กปด.16)',
    date: '23 ตุลาคม 2566, 16:20 น.',
    timestamp: Date.now() - 1000 * 60 * 60 * 20,
    status: 'passed',
    issues: [],
    checkItems: {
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
    },
    notes: 'สภาพรถสมบูรณ์ สะอาดเรียบร้อย',
    createdAt: new Date().toISOString()
  },
  {
    staffId: '60421',
    staffName: 'นายสมชาย รักดี (ผู้ตรวจ)',
    busNumber: '6-50095',
    route: '511',
    depot: 'อู่พุทธมณฑลสาย 3 (กปด.26,36)',
    date: '23 ตุลาคม 2566, 14:10 น.',
    timestamp: Date.now() - 1000 * 60 * 60 * 22,
    status: 'passed',
    issues: [],
    checkItems: {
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
    },
    notes: 'ผ่านการตรวจมาตรฐาน',
    createdAt: new Date().toISOString()
  }
];

export const INITIAL_SCHEDULES: ScheduleItem[] = [
  {
    id: 'sch-1',
    staffId: '60421',
    staffName: 'นายสมชาย รักดี',
    date: '2026-10-18',
    dayLabel: 'พ.',
    dayNumber: 18,
    shiftName: 'กะเช้า (ปกติ)',
    shiftType: 'morning',
    shiftTime: '04:30 - 12:30 น.',
    route: '145',
    routeName: 'ปากน้ำ - หมอชิต 2',
    busNumber: '3-40112',
    busType: 'รถปรับอากาศ (ยูโรทู)',
    status: 'active'
  },
  {
    id: 'sch-2',
    staffId: '60421',
    staffName: 'นายสมชาย รักดี',
    date: '2026-10-18',
    dayLabel: 'พ.',
    dayNumber: 18,
    shiftName: 'กะเสริม (โอที)',
    shiftType: 'ot',
    shiftTime: '13:30 - 17:30 น.',
    route: '145',
    routeName: 'ปากน้ำ - แฮปปี้แลนด์',
    busNumber: '3-40112',
    busType: 'คันเดิม',
    status: 'upcoming'
  },
  {
    id: 'sch-3',
    staffId: '60421',
    staffName: 'นายสมชาย รักดี',
    date: '2026-10-19',
    dayLabel: 'พฤ.',
    dayNumber: 19,
    shiftName: 'กะบ่าย (ปกติ)',
    shiftType: 'evening',
    shiftTime: '12:00 - 20:00 น.',
    route: '511',
    routeName: 'ปากน้ำ - สายใต้ใหม่',
    busNumber: '6-50341',
    busType: 'รถปรับอากาศ (ยูโรทู)',
    status: 'upcoming'
  }
];

export const INITIAL_EMERGENCIES: EmergencyReport[] = [
  {
    id: 'emg-1',
    type: 'breakdown',
    typeLabel: 'รถเสีย',
    details: 'รถเสียระหว่างทาง หม้อน้ำรั่ว บริเวณแยกลาดพร้าว',
    reportedBy: 'นายสมศักดิ์ ขยันดี',
    staffId: '60421',
    busNumber: '6-50112',
    route: '509',
    location: 'แยกลาดพร้าว มุ่งหน้าหมอชิต',
    timestamp: '24 ต.ค. 2566, 09:15 น.',
    createdAt: Date.now() - 1000 * 60 * 120,
    status: 'in_progress'
  },
  {
    id: 'emg-2',
    type: 'breakdown',
    typeLabel: 'รถเสีย',
    details: 'แอร์ขัดข้อง คอมเพรสเซอร์ตัดการทำงาน',
    reportedBy: 'นายวิชัย ใจตรง',
    staffId: '60388',
    busNumber: '6-50204',
    route: '511',
    location: 'สุขุมวิท 71',
    timestamp: '24 ต.ค. 2566, 08:50 น.',
    createdAt: Date.now() - 1000 * 60 * 150,
    status: 'in_progress'
  },
  {
    id: 'emg-3',
    type: 'breakdown',
    typeLabel: 'รถเสีย',
    details: 'แอร์ขัดข้อง ไม่เย็น มีกลิ่นไหม้เล็กน้อย',
    reportedBy: 'นายเกรียงไกร มั่นคง',
    staffId: '60219',
    busNumber: '6-50189',
    route: '84',
    location: 'อู่บรมราชชนนี',
    timestamp: '24 ต.ค. 2566, 07:30 น.',
    createdAt: Date.now() - 1000 * 60 * 200,
    status: 'resolved'
  }
];

// Initialize sample data in Firestore if collection is empty
export async function ensureInitialData() {
  try {
    const inspectionsSnap = await getDocs(collection(db, 'inspections'));
    if (inspectionsSnap.empty) {
      for (const item of INITIAL_INSPECTIONS) {
        await addDoc(collection(db, 'inspections'), item);
      }
    }

    const schedulesSnap = await getDocs(collection(db, 'schedules'));
    if (schedulesSnap.empty) {
      for (const item of INITIAL_SCHEDULES) {
        await setDoc(doc(db, 'schedules', item.id), item);
      }
    }

    const emergenciesSnap = await getDocs(collection(db, 'emergencies'));
    if (emergenciesSnap.empty) {
      for (const item of INITIAL_EMERGENCIES) {
        await setDoc(doc(db, 'emergencies', item.id), item);
      }
    }
  } catch (error) {
    console.warn('Firestore initial data note:', error);
  }
}

// Add new inspection
export async function createInspection(data: Omit<InspectionRecord, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'inspections'), data);
  return docRef.id;
}

// Add new emergency report
export async function createEmergency(data: Omit<EmergencyReport, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'emergencies'), data);
  return docRef.id;
}
