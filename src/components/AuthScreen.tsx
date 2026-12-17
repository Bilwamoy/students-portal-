import React, { useState } from 'react';
import { ArrowRight, BookOpen, KeyRound, Lock, ShieldCheck, UserCheck, Users } from 'lucide-react';
import { useOers } from '../context/OersContext';

export function AuthScreen() {
  const { loginWithCredentials, quickSwitchRole, resetPassword, setWorkspaceMode } = useOers();

  const [identifier, setIdentifier] = useState('BWU/BTS/23/041');
  const [password, setPassword] = useState('student123');
  const [error, setError] = useState<string | null>(null);

  const [showReset, setShowReset] = useState(false);
  const [resetId, setResetId] = useState('BWU/BTS/23/041');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetFeedback, setResetFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = loginWithCredentials(identifier, password);
    if (!res.ok) {
      setError(res.error ?? 'Authentication failed.');
    }
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    const res = resetPassword(resetId, resetNewPass);
    setResetFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setResetNewPass('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Institutional Bar */}
      <header className="bg-white border-b border-slate-200 px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        <span className="font-display font-bold text-lg tracking-tight text-[#0F294A] whitespace-nowrap shrink-0">
          Brainware University OERS
        </span>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => quickSwitchRole('active-student')}
            className="hover:text-[#0F294A] transition-colors whitespace-nowrap shrink-0"
          >
            Student Portal
          </button>
          <button
            type="button"
            onClick={() => quickSwitchRole('exam-cell')}
            className="hover:text-[#0F294A] transition-colors whitespace-nowrap shrink-0"
          >
            Examination Cell
          </button>
          <button
            type="button"
            onClick={() => quickSwitchRole('admin')}
            className="hover:text-[#0F294A] transition-colors whitespace-nowrap shrink-0"
          >
            Administration
          </button>
          <button
            type="button"
            onClick={() => {
              quickSwitchRole('active-student');
              setWorkspaceMode('lab');
            }}
            className="hover:text-[#0F294A] transition-colors whitespace-nowrap shrink-0"
          >
            Lab Manual
          </button>
          <button
            type="button"
            onClick={() => {
              quickSwitchRole('active-student');
              setWorkspaceMode('report');
            }}
            className="hover:text-[#0F294A] transition-colors whitespace-nowrap shrink-0"
          >
            Lab Report
          </button>
        </nav>
        <button
          type="button"
          onClick={() => {
            quickSwitchRole('active-student');
            setWorkspaceMode('report');
          }}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          Open Submission Report
        </button>
      </header>

      {/* Main Split Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Institutional Context & One-Click Demo Switcher */}
        <section className="lg:col-span-7 space-y-8">
          <div className="space-y-3">
            <p className="text-xs font-medium text-slate-500">
              Department of Computer Science &amp; Engineering · B.Tech CSE · Semester VII · Academic Scheme 2023
            </p>
            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-[#0F294A] leading-tight">
              Online Exam Registration System
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              Centralized semester examination registration portal for eligibility verification, cohort-filtered paper selection, verified sandbox payment processing, acknowledgement generation, and examination-cell administration—paired with all 15 Software Tools &amp; Techniques Lab (PCC-CSG791) experiments.
            </p>
          </div>

          {/* One-Click Viva Demo Persona Switcher */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-semibold text-[#0F294A]">
                  One-Click Viva Demo Role Switcher
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Synthetic laboratory dataset (Appendix D compliant · local browser storage)
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500 whitespace-nowrap">5 Personas</span>
            </div>

            <div className="divide-y divide-slate-100">
              <button
                type="button"
                onClick={() => quickSwitchRole('active-student')}
                className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 px-2 -mx-2 rounded-md transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <UserCheck className="w-4 h-4 text-[#1B3B6F] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Aarav Chatterjee — Active Eligible Student
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      BWU/BTS/23/041 · B.Tech CSE Sem 7 · Active · ₹0 Dues · Tests TC-01, TC-04, TC-05, TC-06, TC-08
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#1B3B6F] shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => quickSwitchRole('ineligible-student')}
                className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 px-2 -mx-2 rounded-md transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <Lock className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Rohan Mukherjee — Inactive / Dues Hold Student
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      BWU/BTS/23/089 · B.Tech CSE Sem 7 · Inactive · ₹4,500 Dues · Tests TC-02 &amp; Exception Routing
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#1B3B6F] shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => quickSwitchRole('waiver-student')}
                className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 px-2 -mx-2 rounded-md transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Ananya Sengupta — Confirmed &amp; Fee-Waiver Student
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      BWU/BTS/23/054 · Confirmed Reg #5001 · Admit Card Issued · Tests TC-07 Duplicate Block
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#1B3B6F] shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => quickSwitchRole('exam-cell')}
                className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 px-2 -mx-2 rounded-md transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <BookOpen className="w-4 h-4 text-[#1B3B6F] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Dr. Souvik Bhattacharya — Examination Cell Staff
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      EMP-EXAM-102 · Configure Sessions, Papers, Fees, Approve Exceptions &amp; Export Reports
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#1B3B6F] shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => quickSwitchRole('admin')}
                className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 px-2 -mx-2 rounded-md transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <Users className="w-4 h-4 text-[#1B3B6F] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Prof. Indrani Dasgupta — System Administrator
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      EMP-ADM-001 · Manage Users &amp; Roles, Institutional Policy Rules &amp; Audit Trail (NFR-05)
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#1B3B6F] shrink-0" />
              </button>
            </div>
          </div>
        </section>

        {/* Right Institutional Sign-In Form */}
        <section className="lg:col-span-5">
          <div className="bg-white border border-slate-200 rounded-lg p-7 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#0F294A]">
                {showReset ? 'Reset Institutional Password' : 'Institutional Sign In'}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {showReset
                  ? 'Update synthetic demo credentials for a registered Roll No or Employee ID.'
                  : 'Authenticate with your institutional Roll Number, Employee ID, or email (FR-01).'}
              </p>
            </div>

            {!showReset ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Roll Number / Employee ID / Email
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. BWU/BTS/23/041 or EMP-EXAM-102"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1B3B6F]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1B3B6F]"
                    required
                  />
                  <p className="text-xs text-slate-500 mt-1.5">
                    Demo credentials: <span className="font-mono">student123</span> ·{' '}
                    <span className="font-mono">staff123</span> ·{' '}
                    <span className="font-mono">admin123</span>
                  </p>
                </div>

                {error && (
                  <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md transition-colors"
                >
                  Sign In to OERS
                </button>

                <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowReset(true);
                      setResetFeedback(null);
                    }}
                    className="text-[#1B3B6F] hover:underline font-medium inline-flex items-center gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    Forgot / Reset Password
                  </button>
                  <span className="text-slate-400">Role-Based Access (NFR-01)</span>
                </div>
              </form>
            ) : (
              <form onSubmit={handleReset} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Roll Number or Employee ID
                  </label>
                  <input
                    type="text"
                    value={resetId}
                    onChange={(e) => setResetId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1B3B6F]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    New Password (min 6 characters)
                  </label>
                  <input
                    type="password"
                    value={resetNewPass}
                    onChange={(e) => setResetNewPass(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1B3B6F]"
                    required
                  />
                </div>

                {resetFeedback && (
                  <div
                    className={`p-3 rounded-md border text-xs ${
                      resetFeedback.ok
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    {resetFeedback.text}
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md transition-colors"
                  >
                    Update Password
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReset(false)}
                    className="py-2.5 px-4 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
                  >
                    Back
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
