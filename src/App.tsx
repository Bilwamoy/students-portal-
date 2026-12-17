import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  ClipboardCheck,
  FileBarChart2,
  FileCheck,
  FileText,
  FlaskConical,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Sliders,
  User,
  Users,
  X,
} from 'lucide-react';
import { OersProvider, useOers } from './context/OersContext';
import { AuthScreen } from './components/AuthScreen';
import { StudentPortal, StudentTab } from './components/StudentPortal';
import { ExamCellPortal, ExamCellTab } from './components/ExamCellPortal';
import { AdminPortal, AdminTab } from './components/AdminPortal';
import { LabManualHub } from './components/lab/LabManualHub';
import { OfficialLabReport } from './components/lab/OfficialLabReport';

function WorkspaceShell() {
  const {
    auth,
    workspaceMode,
    setWorkspaceMode,
    activeLabExp,
    setActiveLabExp,
    quickSwitchRole,
    logout,
    toasts,
    dismissToast,
  } = useOers();

  const [studentTab, setStudentTab] = useState<StudentTab>('overview');
  const [examCellTab, setExamCellTab] = useState<ExamCellTab>('sessions');
  const [adminTab, setAdminTab] = useState<AdminTab>('users');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!auth) {
    return (
      <>
        <AuthScreen />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const handleJumpToLivePortal = (
    preset: 'active-student' | 'ineligible-student' | 'exam-cell' | 'admin'
  ) => {
    quickSwitchRole(preset);
    setWorkspaceMode('oers');
    if (preset === 'active-student' || preset === 'ineligible-student') {
      setStudentTab('register');
    } else if (preset === 'exam-cell') {
      setExamCellTab('sessions');
    } else {
      setAdminTab('audit');
    }
  };

  const breadcrumbTrail = () => {
    if (workspaceMode === 'report') {
      return 'PCC-CSG791 / Official Lab Report (Bilwamoy Chakraborty · 23010307040)';
    }
    if (workspaceMode === 'lab') {
      return `PCC-CSG791 Lab Manual / Experiment ${activeLabExp}`;
    }
    if (auth.role === 'Student') {
      const labelMap: Record<StudentTab, string> = {
        overview: 'Exam Schedule',
        register: 'Register for Exam',
        registrations: 'My Registrations',
        profile: 'Profile',
      };
      return `OERS / Student Portal / ${labelMap[studentTab]}`;
    }
    if (auth.role === 'ExamCellStaff') {
      const labelMap: Record<ExamCellTab, string> = {
        sessions: 'Sessions & Papers',
        exceptions: 'Exceptions & Admit Cards',
        reports: 'Reports & Reconciliation',
      };
      return `OERS / Examination Cell / ${labelMap[examCellTab]}`;
    }
    const labelMap: Record<AdminTab, string> = {
      users: 'Users & Roles',
      policy: 'Institutional Rules',
      audit: 'Audit Trail',
    };
    return `OERS / Administration / ${labelMap[adminTab]}`;
  };

  const navItemClass = (active: boolean) =>
    `w-full px-3 py-2 rounded-md text-xs font-medium flex items-center gap-2.5 transition-colors text-left ${
      active
        ? 'bg-white/15 text-white font-semibold'
        : 'text-slate-300 hover:bg-white/8 hover:text-white'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F294A] text-white">
      {/* Sidebar Brand */}
      <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
        <span className="font-display font-bold text-base tracking-tight whitespace-nowrap">
          Brainware OERS
        </span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1 text-slate-300 hover:text-white"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role-Specific OERS Modules */}
      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div className="space-y-1">
          <div className="px-3 text-[11px] font-semibold text-slate-400 mb-2">
            {auth.role === 'Student'
              ? 'Student Workspace'
              : auth.role === 'ExamCellStaff'
                ? 'Examination Cell'
                : 'Administration'}
          </div>

          {auth.role === 'Student' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceMode('oers');
                  setStudentTab('overview');
                  setMobileMenuOpen(false);
                }}
                className={navItemClass(workspaceMode === 'oers' && studentTab === 'overview')}
              >
                <Calendar className="w-4 h-4 shrink-0" />
                Exam Schedule
              </button>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceMode('oers');
                  setStudentTab('register');
                  setMobileMenuOpen(false);
                }}
                className={navItemClass(workspaceMode === 'oers' && studentTab === 'register')}
              >
                <ClipboardCheck className="w-4 h-4 shrink-0" />
                Register for Exam
              </button>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceMode('oers');
                  setStudentTab('registrations');
                  setMobileMenuOpen(false);
                }}
                className={navItemClass(workspaceMode === 'oers' && studentTab === 'registrations')}
              >
                <FileText className="w-4 h-4 shrink-0" />
                My Registrations
              </button>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceMode('oers');
                  setStudentTab('profile');
                  setMobileMenuOpen(false);
                }}
                className={navItemClass(workspaceMode === 'oers' && studentTab === 'profile')}
              >
                <User className="w-4 h-4 shrink-0" />
                Student Profile
              </button>
            </>
          )}

          {auth.role === 'ExamCellStaff' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceMode('oers');
                  setExamCellTab('sessions');
                  setMobileMenuOpen(false);
                }}
                className={navItemClass(workspaceMode === 'oers' && examCellTab === 'sessions')}
              >
                <Calendar className="w-4 h-4 shrink-0" />
                Sessions &amp; Papers
              </button>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceMode('oers');
                  setExamCellTab('exceptions');
                  setMobileMenuOpen(false);
                }}
                className={navItemClass(workspaceMode === 'oers' && examCellTab === 'exceptions')}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                Exceptions &amp; Admit Cards
              </button>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceMode('oers');
                  setExamCellTab('reports');
                  setMobileMenuOpen(false);
                }}
                className={navItemClass(workspaceMode === 'oers' && examCellTab === 'reports')}
              >
                <FileBarChart2 className="w-4 h-4 shrink-0" />
                Reports &amp; Reconciliation
              </button>
            </>
          )}

          {auth.role === 'Administrator' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceMode('oers');
                  setAdminTab('users');
                  setMobileMenuOpen(false);
                }}
                className={navItemClass(workspaceMode === 'oers' && adminTab === 'users')}
              >
                <Users className="w-4 h-4 shrink-0" />
                Users &amp; Roles
              </button>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceMode('oers');
                  setAdminTab('policy');
                  setMobileMenuOpen(false);
                }}
                className={navItemClass(workspaceMode === 'oers' && adminTab === 'policy')}
              >
                <Sliders className="w-4 h-4 shrink-0" />
                Institutional Rules
              </button>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceMode('oers');
                  setAdminTab('audit');
                  setMobileMenuOpen(false);
                }}
                className={navItemClass(workspaceMode === 'oers' && adminTab === 'audit')}
              >
                <Settings className="w-4 h-4 shrink-0" />
                Audit Trail (NFR-05)
              </button>
            </>
          )}
        </div>

        {/* PCC-CSG791 Lab Manual Shortcuts */}
        <div className="space-y-1 border-t border-white/10 pt-5">
          <div className="px-3 text-[11px] font-semibold text-slate-400 mb-2">
            PCC-CSG791 Lab Manual
          </div>
          <button
            type="button"
            onClick={() => {
              setWorkspaceMode('lab');
              setMobileMenuOpen(false);
            }}
            className={navItemClass(workspaceMode === 'lab' && activeLabExp !== 15)}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            All 15 Experiments
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveLabExp(15);
              setWorkspaceMode('lab');
              setMobileMenuOpen(false);
            }}
            className={navItemClass(workspaceMode === 'lab' && activeLabExp === 15)}
          >
            <FlaskConical className="w-4 h-4 shrink-0" />
            Live Test Suite (TC-01..08)
          </button>
          <button
            type="button"
            onClick={() => {
              setWorkspaceMode('report');
              setMobileMenuOpen(false);
            }}
            className={navItemClass(workspaceMode === 'report')}
          >
            <FileCheck className="w-4 h-4 shrink-0" />
            Submission Report (PDF)
          </button>
        </div>

        {/* One-Click Viva Demo Role Switcher */}
        <div className="space-y-1.5 border-t border-white/10 pt-5">
          <div className="px-3 text-[11px] font-semibold text-slate-400 mb-1.5">
            Quick Demo Role Switch
          </div>
          {(
            [
              ['active-student', 'Student (Eligible)'],
              ['ineligible-student', 'Student (Inactive / Hold)'],
              ['waiver-student', 'Student (Confirmed / Waiver)'],
              ['exam-cell', 'Examination Cell Staff'],
              ['admin', 'System Administrator'],
            ] as const
          ).map(([preset, label]) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                quickSwitchRole(preset);
                setMobileMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs text-slate-300 hover:text-white hover:bg-white/10 rounded transition-colors truncate"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Signed-in Profile Footer */}
      <div className="p-4 border-t border-white/10 space-y-2.5">
        <div className="text-xs">
          <div className="font-semibold text-white truncate">{auth.fullName}</div>
          <div className="font-mono text-[11px] text-slate-400 truncate">
            {auth.identifier} · {auth.role}
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="w-full py-1.5 px-3 text-xs font-medium text-slate-200 bg-white/10 hover:bg-white/15 rounded-md inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30 no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="w-64 h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Clean Single-Row Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-5 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-20 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 text-slate-600 hover:text-[#0F294A] rounded"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-medium text-slate-600 truncate">
              {breadcrumbTrail()}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setWorkspaceMode(workspaceMode === 'report' ? 'oers' : 'report')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            {workspaceMode === 'report' ? 'Return to Live OERS' : 'Official Lab Report (PDF)'}
          </button>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 lg:px-8 py-8">
          {workspaceMode === 'report' ? (
            <OfficialLabReport />
          ) : workspaceMode === 'lab' ? (
            <LabManualHub onJumpToLivePortal={handleJumpToLivePortal} />
          ) : auth.role === 'Student' ? (
            <StudentPortal activeTab={studentTab} onChangeTab={setStudentTab} />
          ) : auth.role === 'ExamCellStaff' ? (
            <ExamCellPortal activeTab={examCellTab} onChangeTab={setExamCellTab} />
          ) : (
            <AdminPortal activeTab={adminTab} onChangeTab={setAdminTab} />
          )}
        </main>
      </div>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ReturnType<typeof useOers>['toasts'];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm w-full no-print">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`bg-white border rounded-lg p-3.5 shadow-md flex items-start justify-between gap-3 ${
            t.tone === 'success'
              ? 'border-emerald-300'
              : t.tone === 'error'
                ? 'border-red-300'
                : t.tone === 'warning'
                  ? 'border-amber-300'
                  : 'border-slate-300'
          }`}
        >
          <div className="text-xs">
            <div className="font-semibold text-slate-900">{t.title}</div>
            {t.description && <div className="text-slate-600 mt-0.5">{t.description}</div>}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            className="text-slate-400 hover:text-slate-700"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <OersProvider>
      <WorkspaceShell />
    </OersProvider>
  );
}
