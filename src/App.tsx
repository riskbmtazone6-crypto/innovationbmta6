import React, { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { 
  db, 
  auth, 
  ensureInitialData, 
  createInspection, 
  createEmergency,
  INITIAL_INSPECTIONS,
  INITIAL_SCHEDULES,
  INITIAL_EMERGENCIES
} from './lib/firebase';
import { 
  initGoogleOAuth, 
  getStoredGoogleToken,
  exportToGoogleSheets 
} from './lib/googleWorkspace';
import type { 
  TabType, 
  InspectionRecord, 
  ScheduleItem, 
  EmergencyReport 
} from './types';

import { TopAppBar } from './components/TopAppBar';
import { NavigationDrawer } from './components/NavigationDrawer';
import { BottomNavBar } from './components/BottomNavBar';
import { DashboardView } from './components/DashboardView';
import { ReportsView } from './components/ReportsView';
import { InspectionFormView } from './components/InspectionFormView';
import { EmergencyView } from './components/EmergencyView';
import { ScheduleView } from './components/ScheduleView';
import { InspectionDetailModal } from './components/InspectionDetailModal';
import { GoogleSyncModal } from './components/GoogleSyncModal';
import { StaffProfileModal } from './components/StaffProfileModal';

export default function App() {
  const [currentTab, setCurrentTab] = useState<TabType>('dashboard');
  const [inspections, setInspections] = useState<InspectionRecord[]>([]);
  const [schedules, setSchedules] = useState<ScheduleItem[]>(INITIAL_SCHEDULES);
  const [emergencies, setEmergencies] = useState<EmergencyReport[]>(INITIAL_EMERGENCIES);
  
  // Modals state
  const [selectedInspection, setSelectedInspection] = useState<InspectionRecord | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isGoogleSyncOpen, setIsGoogleSyncOpen] = useState(false);
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>('riskbmta.zone6@gmail.com');
  const [isExporting, setIsExporting] = useState(false);

  // Pre-fill fields for Inspection Form
  const [prefilledBusNumber, setPrefilledBusNumber] = useState('6-50341');
  const [prefilledRoute, setPrefilledRoute] = useState('511');

  // 1. Initialize Firebase seed & Listen to Firestore Collections
  useEffect(() => {
    ensureInitialData();

    // Check Google Token
    if (getStoredGoogleToken()) {
      setIsGoogleConnected(true);
    }
    initGoogleOAuth((token) => {
      if (token) setIsGoogleConnected(true);
    });

    // Auth state listener
    const unsubAuth = onAuthStateChanged(auth, (user: User | null) => {
      if (user?.email) {
        setUserEmail(user.email);
      }
    });

    // Subscribe to Inspections
    const qInspections = query(collection(db, 'inspections'));
    const unsubInspections = onSnapshot(
      qInspections,
      (snapshot) => {
        if (!snapshot.empty) {
          const list: InspectionRecord[] = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<InspectionRecord, 'id'>),
          }));
          // Sort by timestamp desc
          list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
          setInspections(list);
        } else {
          setInspections(
            INITIAL_INSPECTIONS.map((item, idx) => ({ id: `init-${idx}`, ...item }))
          );
        }
      },
      (error) => {
        console.warn('Firestore inspections snapshot fallback:', error);
        setInspections(
          INITIAL_INSPECTIONS.map((item, idx) => ({ id: `init-${idx}`, ...item }))
        );
      }
    );

    // Subscribe to Emergencies
    const qEmergencies = query(collection(db, 'emergencies'));
    const unsubEmergencies = onSnapshot(
      qEmergencies,
      (snapshot) => {
        if (!snapshot.empty) {
          const list: EmergencyReport[] = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<EmergencyReport, 'id'>),
          }));
          list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          setEmergencies(list);
        }
      },
      (err) => console.warn('Firestore emergencies snapshot fallback:', err)
    );

    // Subscribe to Schedules
    const qSchedules = query(collection(db, 'schedules'));
    const unsubSchedules = onSnapshot(
      qSchedules,
      (snapshot) => {
        if (!snapshot.empty) {
          const list: ScheduleItem[] = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<ScheduleItem, 'id'>),
          }));
          setSchedules(list);
        }
      },
      (err) => console.warn('Firestore schedules snapshot fallback:', err)
    );

    return () => {
      unsubAuth();
      unsubInspections();
      unsubEmergencies();
      unsubSchedules();
    };
  }, []);

  // Handle new inspection submit
  const handleCreateInspection = async (data: Omit<InspectionRecord, 'id'>) => {
    try {
      const newId = await createInspection(data);
      const newRecord = { id: newId, ...data };
      setInspections((prev) => [newRecord, ...prev]);
    } catch (e) {
      console.warn('Fallback save local inspection:', e);
      const fallbackId = `local-${Date.now()}`;
      setInspections((prev) => [{ id: fallbackId, ...data }, ...prev]);
    }
  };

  // Handle new emergency submit
  const handleCreateEmergency = async (data: Omit<EmergencyReport, 'id'>) => {
    try {
      const newId = await createEmergency(data);
      const newRecord = { id: newId, ...data };
      setEmergencies((prev) => [newRecord, ...prev]);
    } catch (e) {
      console.warn('Fallback save local emergency:', e);
      const fallbackId = `local-emg-${Date.now()}`;
      setEmergencies((prev) => [{ id: fallbackId, ...data }, ...prev]);
    }
  };

  // Shortcut from Schedule to Inspection Form
  const handleStartInspectionFromSchedule = (busNo: string, routeName: string) => {
    setPrefilledBusNumber(busNo);
    setPrefilledRoute(routeName);
    setCurrentTab('inspections');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Direct export to Google Sheets
  const handleDirectExportSheets = async () => {
    setIsExporting(true);
    try {
      const result = await exportToGoogleSheets(inspections, emergencies);
      setIsGoogleConnected(true);
      setIsGoogleSyncOpen(true);
    } catch (err) {
      console.error(err);
      setIsGoogleSyncOpen(true);
    } finally {
      setIsExporting(false);
    }
  };

  const activeEmergenciesCount = emergencies.filter((e) => e.status !== 'resolved').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 flex flex-col antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top App Bar */}
      <TopAppBar
        currentTab={currentTab}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenGoogleSync={() => setIsGoogleSyncOpen(true)}
        isGoogleConnected={isGoogleConnected}
        userEmail={userEmail}
      />

      {/* Desktop Navigation Drawer */}
      <NavigationDrawer
        currentTab={currentTab}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenGoogleSync={() => setIsGoogleSyncOpen(true)}
        isGoogleConnected={isGoogleConnected}
        emergencyCount={activeEmergenciesCount}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto pt-20 pb-24 md:pb-12 px-4 md:px-8 md:pl-88 transition-all">
        {currentTab === 'dashboard' && (
          <DashboardView
            inspections={inspections}
            emergencies={emergencies}
            onDownloadReport={handleDirectExportSheets}
            onOpenGoogleSync={() => setIsGoogleSyncOpen(true)}
            onNavigateTab={(tab) => {
              setCurrentTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            isExporting={isExporting}
          />
        )}

        {currentTab === 'inspections' && (
          <InspectionFormView
            onSubmitInspection={handleCreateInspection}
            prefilledBusNumber={prefilledBusNumber}
            prefilledRoute={prefilledRoute}
            isGoogleConnected={isGoogleConnected}
          />
        )}

        {currentTab === 'reports' && (
          <ReportsView
            inspections={inspections}
            onSelectInspection={(item) => setSelectedInspection(item)}
            onOpenNewInspection={() => setCurrentTab('inspections')}
            onExportSheets={handleDirectExportSheets}
            isExporting={isExporting}
          />
        )}

        {currentTab === 'schedule' && (
          <ScheduleView
            schedules={schedules}
            onStartInspection={handleStartInspectionFromSchedule}
          />
        )}

        {currentTab === 'emergency' && (
          <EmergencyView
            onSubmitEmergency={handleCreateEmergency}
            emergencies={emergencies}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNavBar
        currentTab={currentTab}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        emergencyCount={activeEmergenciesCount}
      />

      {/* Inspection Detail Modal */}
      <InspectionDetailModal
        inspection={selectedInspection}
        onClose={() => setSelectedInspection(null)}
        onExportSheets={handleDirectExportSheets}
      />

      {/* Google Workspace Sync Modal */}
      <GoogleSyncModal
        isOpen={isGoogleSyncOpen}
        onClose={() => setIsGoogleSyncOpen(false)}
        inspections={inspections}
        emergencies={emergencies}
        isGoogleConnected={isGoogleConnected}
        setIsGoogleConnected={setIsGoogleConnected}
      />

      {/* Staff Profile Modal */}
      <StaffProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        userEmail={userEmail}
      />
    </div>
  );
}
