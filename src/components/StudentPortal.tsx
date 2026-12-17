import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Printer,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useOers } from '../context/OersContext';
import { EligibilityService, FeeService } from '../services/oersDomain';
import { ExceptionRequest, Registration } from '../types/oers';

export type StudentTab = 'overview' | 'register' | 'registrations' | 'profile';

interface StudentPortalProps {
  activeTab: StudentTab;
  onChangeTab: (tab: StudentTab) => void;
}

export function StudentPortal({ activeTab, onChangeTab }: StudentPortalProps) {
  const {
    db,
    auth,
    initiateStudentRegistration,
    completeSandboxPayment,
    confirmWaivedRegistration,
    cancelRegistration,
    submitExceptionRequest,
    resetPassword,
    notify,
  } = useOers();

  const student = db.students.find((s) => s.student_id === auth?.userId) ?? db.students[0];

  // Registration Wizard State
  const [selectedExamId, setSelectedExamId] = useState<number>(
    db.examSessions.find((e) => e.status === 'Open')?.exam_id ?? db.examSessions[0]?.exam_id ?? 1
  );
  const [selectedOfferingIds, setSelectedOfferingIds] = useState<number[]>([]);
  const [selectionError, setSelectionError] = useState<string | null>(null);

  // Exception Request Form State
  const [exceptionCategory, setExceptionCategory] =
    useState<ExceptionRequest['category']>('Eligibility Override');
  const [exceptionReason, setExceptionReason] = useState('');

  // Sandbox Payment Gateway Modal State
  const [gatewayModal, setGatewayModal] = useState<{
    registrationId: number;
    gatewayRef: string;
    amount: number;
    sessionName: string;
    methodLabel: string;
    processing: boolean;
    lastResult?: { outcome: string; message: string; idempotent?: boolean };
  } | null>(null);

  // Printable Acknowledgement Modal State
  const [ackRegistrationId, setAckRegistrationId] = useState<number | null>(null);

  // Profile Password Reset State
  const [newPassword, setNewPassword] = useState('');

  const selectedSession = db.examSessions.find((e) => e.exam_id === selectedExamId) ?? db.examSessions[0];

  const eligibility = useMemo(() => {
    if (!selectedSession) return null;
    return EligibilityService.checkStudent(
      student,
      selectedSession,
      db.registrations,
      db.policy.simulated_today
    );
  }, [student, selectedSession, db.registrations, db.policy.simulated_today]);

  const eligibleOfferings = useMemo(() => {
    if (!selectedSession) return [];
    return EligibilityService.getEligibleOfferings(
      student,
      selectedSession.exam_id,
      db.examPapers,
      db.papers
    );
  }, [student, selectedSession, db.examPapers, db.papers]);

  const selectedOfferingObjects = useMemo(
    () => eligibleOfferings.filter((o) => selectedOfferingIds.includes(o.offering_id)),
    [eligibleOfferings, selectedOfferingIds]
  );

  const feeBreakdown = useMemo(() => {
    if (!selectedSession || selectedOfferingObjects.length === 0) return null;
    try {
      return FeeService.calculateBreakdown(selectedOfferingObjects, selectedSession, student);
    } catch {
      return null;
    }
  }, [selectedOfferingObjects, selectedSession, student]);

  const studentRegistrations = useMemo(
    () =>
      db.registrations
        .filter((r) => r.student_id === student.student_id)
        .sort((a, b) => b.registration_id - a.registration_id),
    [db.registrations, student.student_id]
  );

  const studentExceptions = useMemo(
    () => db.exceptions.filter((ex) => ex.student_id === student.student_id),
    [db.exceptions, student.student_id]
  );

  const toggleOffering = (offeringId: number) => {
    setSelectionError(null);
    setSelectedOfferingIds((prev) =>
      prev.includes(offeringId) ? prev.filter((id) => id !== offeringId) : [...prev, offeringId]
    );
  };

  const handleProceedToPayment = () => {
    setSelectionError(null);
    if (!selectedSession) return;

    const validation = EligibilityService.validatePaperSet(
      selectedOfferingIds,
      eligibleOfferings,
      db.policy
    );
    if (!validation.valid) {
      setSelectionError(validation.errors[0]);
      notify('Paper Selection Invalid', validation.errors[0], 'error');
      return;
    }

    if (student.fee_waiver_approved) {
      const waived = confirmWaivedRegistration(
        student.student_id,
        selectedSession.exam_id,
        selectedOfferingIds
      );
      if (!waived.ok) {
        setSelectionError(waived.error ?? 'Unable to confirm fee-waiver registration.');
        return;
      }
      setSelectedOfferingIds([]);
      if (waived.registration) {
        setAckRegistrationId(waived.registration.registration_id);
      }
      onChangeTab('registrations');
      return;
    }

    const res = initiateStudentRegistration(
      student.student_id,
      selectedSession.exam_id,
      selectedOfferingIds
    );
    if (!res.ok || !res.registration || !res.gatewayRef) {
      setSelectionError(res.error ?? 'Could not initiate registration.');
      notify('Registration Blocked', res.error, 'error');
      return;
    }

    setGatewayModal({
      registrationId: res.registration.registration_id,
      gatewayRef: res.gatewayRef,
      amount: res.registration.total_fee,
      sessionName: selectedSession.session_name,
      methodLabel: 'UPI Sandbox Gateway',
      processing: false,
    });
  };

  const triggerGatewayOutcome = (outcome: 'Success' | 'Failed' | 'Pending') => {
    if (!gatewayModal) return;
    setGatewayModal((prev) => (prev ? { ...prev, processing: true } : null));

    window.setTimeout(() => {
      const result = completeSandboxPayment(gatewayModal.registrationId, {
        gateway_ref: gatewayModal.gatewayRef,
        outcome,
        method_label: gatewayModal.methodLabel,
      });

      setGatewayModal((prev) =>
        prev
          ? {
              ...prev,
              processing: false,
              lastResult: {
                outcome,
                message: result.message,
                idempotent: result.idempotentDuplicate,
              },
            }
          : null
      );

      if (outcome === 'Success') {
        setSelectedOfferingIds([]);
      }
    }, 320);
  };

  const openReconcileModal = (reg: Registration) => {
    const payment = db.payments
      .filter((p) => p.registration_id === reg.registration_id)
      .sort((a, b) => b.payment_id - a.payment_id)[0];
    const session = db.examSessions.find((e) => e.exam_id === reg.exam_id);
    if (!payment) return;

    setGatewayModal({
      registrationId: reg.registration_id,
      gatewayRef: payment.gateway_ref,
      amount: reg.total_fee,
      sessionName: session?.session_name ?? `Exam Session #${reg.exam_id}`,
      methodLabel: payment.method_label,
      processing: false,
    });
  };

  const handleExceptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession || !exceptionReason.trim()) return;
    submitExceptionRequest(
      student.student_id,
      selectedSession.exam_id,
      exceptionCategory,
      exceptionReason
    );
    setExceptionReason('');
  };

  const ackReg = ackRegistrationId
    ? db.registrations.find((r) => r.registration_id === ackRegistrationId) ?? null
    : null;

  const statusTone = (status: string) => {
    if (status === 'Confirmed' || status === 'Active' || status === 'Open' || status === 'Success' || status === 'Issued' || status === 'Approved') {
      return 'text-emerald-700 font-semibold';
    }
    if (status === 'Pending Payment' || status === 'Pending' || status === 'On Hold' || status === 'Eligible' || status === 'Draft') {
      return 'text-amber-700 font-semibold';
    }
    return 'text-red-700 font-semibold';
  };

  return (
    <div className="space-y-8">
      {/* Contextual Top Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-[#0F294A] tracking-tight">
            Student Examination Portal
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {student.full_name} · {student.roll_no} · {student.programme} Semester {student.semester} · Status:{' '}
            <span className={statusTone(student.status)}>{student.status}</span>
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
          {(
            [
              ['overview', 'Exam Schedule'],
              ['register', 'Register for Exam'],
              ['registrations', `My Registrations (${studentRegistrations.length})`],
              ['profile', 'Profile'],
            ] as Array<[StudentTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                activeTab === id
                  ? 'bg-white text-[#0F294A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F294A]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: OVERVIEW & EXAM SCHEDULE */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Flat Metric Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="text-xs text-slate-500">Academic Standing</div>
              <div className={`text-xl font-bold mt-1 ${statusTone(student.status)}`}>
                {student.status}
              </div>
              <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                Dues: ₹{student.dues_amount.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="text-xs text-slate-500">Open Exam Sessions</div>
              <div className="text-xl font-bold text-[#0F294A] mt-1 font-mono tabular-nums">
                {db.examSessions.filter((e) => e.status === 'Open').length}
              </div>
              <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                Date: {db.policy.simulated_today}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="text-xs text-slate-500">Confirmed Registrations</div>
              <div className="text-xl font-bold text-[#0F294A] mt-1 font-mono tabular-nums">
                {studentRegistrations.filter((r) => r.status === 'Confirmed').length}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {student.fee_waiver_approved ? 'Fee Waiver Approved' : 'Standard Fee Policy'}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="text-xs text-slate-500">Cohort Papers Available</div>
              <div className="text-xl font-bold text-[#0F294A] mt-1 font-mono tabular-nums">
                {db.papers.filter((p) => p.programme === student.programme && p.semester === student.semester).length}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {student.programme} · Sem {student.semester}
              </div>
            </div>
          </div>

          {/* Examination Schedule Table (FR-02) */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-[#0F294A]">
                  Configured Examination Sessions (FR-02)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Students may register only during open institutional registration windows.
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-6">Examination Session</th>
                    <th className="py-3 px-4">Exam Window</th>
                    <th className="py-3 px-4">Deadline</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {db.examSessions.map((session) => {
                    const existing = studentRegistrations.find(
                      (r) => r.exam_id === session.exam_id && r.status !== 'Cancelled'
                    );
                    return (
                      <tr key={session.exam_id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-6">
                          <div className="font-semibold text-slate-900">{session.session_name}</div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            Session #{session.exam_id}
                            {session.late_fee_enabled
                              ? ` · Late fee ₹${session.late_fee_amount} active`
                              : ' · Standard fee schedule'}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                          {session.start_date} to {session.end_date}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-800 tabular-nums whitespace-nowrap">
                          {session.registration_deadline}
                        </td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          <span className={statusTone(session.status)}>{session.status}</span>
                        </td>
                        <td className="py-3.5 px-6 text-right whitespace-nowrap">
                          {existing ? (
                            <button
                              type="button"
                              onClick={() => onChangeTab('registrations')}
                              className="px-3 py-1.5 text-xs font-semibold text-[#1B3B6F] border border-[#1B3B6F]/30 hover:bg-[#1B3B6F]/5 rounded-md transition-colors"
                            >
                              View Reg #{existing.registration_id} ({existing.status})
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedExamId(session.exam_id);
                                setSelectedOfferingIds([]);
                                onChangeTab('register');
                              }}
                              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md transition-colors"
                            >
                              {session.status === 'Open' ? 'Proceed to Register' : 'Check Eligibility'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: REGISTER FOR EXAMINATION (7-STEP FLOW) */}
      {activeTab === 'register' && selectedSession && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Session Picker, Eligibility Validation & Paper Selection */}
          <div className="lg:col-span-8 space-y-6">
            {/* Step 1: Session Selector */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-[#0F294A]">
                    1. Select Examination Session
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Choose an examination session to validate eligibility and view permitted papers.
                  </p>
                </div>
                <select
                  value={selectedExamId}
                  onChange={(e) => {
                    setSelectedExamId(Number(e.target.value));
                    setSelectedOfferingIds([]);
                    setSelectionError(null);
                  }}
                  className="px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1B3B6F]"
                >
                  {db.examSessions.map((s) => (
                    <option key={s.exam_id} value={s.exam_id}>
                      {s.session_name} ({s.status})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Step 2: Automated EligibilityService Validation (FR-03) */}
            {eligibility && (
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-semibold text-[#0F294A]">
                      2. Automated Eligibility Verification (FR-03)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Evaluated by EligibilityService.checkStudent() against active institutional rules.
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      eligibility.eligible ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {eligibility.eligible ? 'Eligible to Register' : 'Registration Blocked'}
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {eligibility.checks.map((chk) => (
                    <div key={chk.rule} className="py-3 flex items-start justify-between gap-4">
                      <div className="flex items-start gap-2.5">
                        {chk.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                        )}
                        <div>
                          <div className="text-sm font-medium text-slate-900">{chk.rule}</div>
                          <div className="text-xs text-slate-600 mt-0.5">{chk.message}</div>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-mono whitespace-nowrap ${
                          chk.passed ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {chk.passed ? 'PASS' : 'BLOCKED'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Exception Routing Form when Ineligible */}
                {!eligibility.eligible && (
                  <form
                    onSubmit={handleExceptionSubmit}
                    className="pt-4 border-t border-slate-200 space-y-3"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#0F294A]">
                      <ShieldAlert className="w-4 h-4 text-amber-600" />
                      Route Exceptional Case to Examination Cell
                    </div>
                    <p className="text-xs text-slate-600">
                      If your hold or eligibility status requires manual review, submit a verification request to Examination Cell Staff.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <select
                        value={exceptionCategory}
                        onChange={(e) =>
                          setExceptionCategory(e.target.value as ExceptionRequest['category'])
                        }
                        className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                      >
                        <option value="Eligibility Override">Eligibility Override</option>
                        <option value="Fee Waiver">Fee Waiver Request</option>
                        <option value="Late Registration">Late Registration</option>
                      </select>
                      <input
                        type="text"
                        value={exceptionReason}
                        onChange={(e) => setExceptionReason(e.target.value)}
                        placeholder="Provide justification or receipt reference..."
                        className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md transition-colors"
                    >
                      Submit Exception Request
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Step 3: Cohort-Filtered Paper Selection (FR-04) */}
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-[#0F294A]">
                    3. Select Eligible Papers (FR-04)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Showing only papers configured for {student.programme} · Semester {student.semester} (Min{' '}
                    {db.policy.min_papers_per_session}, Max {db.policy.max_papers_per_session} papers).
                  </p>
                </div>
                {eligibility?.eligible && eligibleOfferings.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedOfferingIds(
                        selectedOfferingIds.length === eligibleOfferings.length
                          ? []
                          : eligibleOfferings
                              .slice(0, db.policy.max_papers_per_session)
                              .map((o) => o.offering_id)
                      )
                    }
                    className="text-xs font-semibold text-[#1B3B6F] hover:underline"
                  >
                    {selectedOfferingIds.length === eligibleOfferings.length
                      ? 'Clear Selection'
                      : 'Select All Permitted'}
                  </button>
                )}
              </div>

              {eligibleOfferings.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No papers are currently offered in this session for {student.programme} Semester{' '}
                  {student.semester}.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                        <th className="py-3 px-6 w-12">Pick</th>
                        <th className="py-3 px-4">Paper Code</th>
                        <th className="py-3 px-4">Paper Title</th>
                        <th className="py-3 px-4 text-right">Credits</th>
                        <th className="py-3 px-6 text-right">Exam Fee</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {eligibleOfferings.map((item) => {
                        const checked = selectedOfferingIds.includes(item.offering_id);
                        return (
                          <tr
                            key={item.offering_id}
                            onClick={() => eligibility?.eligible && toggleOffering(item.offering_id)}
                            className={`transition-colors ${
                              eligibility?.eligible
                                ? 'cursor-pointer hover:bg-slate-50'
                                : 'opacity-55 cursor-not-allowed'
                            } ${checked ? 'bg-[#1B3B6F]/[0.04]' : ''}`}
                          >
                            <td className="py-3 px-6">
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={!eligibility?.eligible}
                                onChange={() => toggleOffering(item.offering_id)}
                                onClick={(e) => e.stopPropagation()}
                                className="w-4 h-4 accent-[#1B3B6F] rounded"
                              />
                            </td>
                            <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0F294A] whitespace-nowrap">
                              {item.paper.paper_code}
                            </td>
                            <td className="py-3 px-4 text-slate-800">{item.paper.title}</td>
                            <td className="py-3 px-4 font-mono text-xs text-slate-600 text-right tabular-nums">
                              {item.paper.credits}
                            </td>
                            <td className="py-3 px-6 font-mono text-xs font-semibold text-slate-900 text-right tabular-nums whitespace-nowrap">
                              ₹{item.fee.toLocaleString('en-IN')}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Live Fee Summary & Checkout Action (FR-05 / FR-06) */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-6 space-y-5 sticky top-6">
            <div>
              <h2 className="text-base font-semibold text-[#0F294A]">
                4. Fee Review &amp; Confirmation
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Calculated dynamically from configured ExamPaper rules (FR-05).
              </p>
            </div>

            <div className="space-y-2.5 text-sm border-y border-slate-100 py-4">
              <div className="flex items-center justify-between text-slate-600">
                <span>Selected Papers</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {selectedOfferingObjects.length}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Total Credits</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {selectedOfferingObjects.reduce((acc, o) => acc + o.paper.credits, 0)}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Paper Fee Subtotal</span>
                <span className="font-mono tabular-nums text-slate-900">
                  ₹{(feeBreakdown?.paperSubtotal ?? 0).toLocaleString('en-IN')}
                </span>
              </div>
              {feeBreakdown && feeBreakdown.lateFee > 0 && (
                <div className="flex items-center justify-between text-amber-700">
                  <span>Configured Late Fee</span>
                  <span className="font-mono tabular-nums">
                    +₹{feeBreakdown.lateFee.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              {feeBreakdown && feeBreakdown.isWaived && (
                <div className="flex items-center justify-between text-emerald-700">
                  <span>Approved Fee Waiver</span>
                  <span className="font-mono tabular-nums">
                    -₹{feeBreakdown.waiverDiscount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-base font-bold text-[#0F294A]">
                <span>Total Payable</span>
                <span className="font-mono tabular-nums">
                  ₹{(feeBreakdown?.payableAmount ?? 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {selectionError && (
              <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">
                {selectionError}
              </div>
            )}

            <button
              type="button"
              disabled={!eligibility?.eligible}
              onClick={handleProceedToPayment}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] disabled:bg-slate-300 disabled:cursor-not-allowed rounded-md transition-colors inline-flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              {student.fee_waiver_approved
                ? 'Confirm with Approved Waiver'
                : 'Proceed to Sandbox Payment'}
            </button>

            <p className="text-xs text-slate-500 leading-relaxed">
              Confirmation is generated strictly after verified gateway response (FR-06). This application never stores card numbers, CVV, or UPI PINs.
            </p>
          </aside>
        </div>
      )}

      {/* TAB 3: MY REGISTRATIONS & PRINTABLE ACKNOWLEDGEMENT */}
      {activeTab === 'registrations' && (
        <div className="space-y-4">
          {studentRegistrations.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-12 text-center space-y-3">
              <FileText className="w-8 h-8 text-slate-400 mx-auto" />
              <h2 className="text-base font-semibold text-[#0F294A]">No Registrations Yet</h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Start an examination registration for an open session to view selected papers, payment status, and your official acknowledgement.
              </p>
              <button
                type="button"
                onClick={() => onChangeTab('register')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md transition-colors"
              >
                Start Exam Registration
              </button>
            </div>
          ) : (
            studentRegistrations.map((reg) => {
              const session = db.examSessions.find((e) => e.exam_id === reg.exam_id);
              const details = db.registrationDetails.filter(
                (d) => d.registration_id === reg.registration_id
              );
              const offerings = details
                .map((d) => {
                  const ep = db.examPapers.find((o) => o.offering_id === d.offering_id);
                  const paper = ep ? db.papers.find((p) => p.paper_id === ep.paper_id) : null;
                  return ep && paper ? { ...ep, paper } : null;
                })
                .filter((x): x is NonNullable<typeof x> => Boolean(x));

              const payment = db.payments
                .filter((p) => p.registration_id === reg.registration_id)
                .sort((a, b) => b.payment_id - a.payment_id)[0];

              return (
                <div
                  key={reg.registration_id}
                  className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <div className="text-xs font-mono text-slate-500 tabular-nums">
                        Registration #{reg.registration_id} · Created{' '}
                        {new Date(reg.created_at).toLocaleDateString('en-IN')}
                      </div>
                      <h3 className="text-base font-bold text-[#0F294A] mt-0.5">
                        {session?.session_name ?? `Exam Session #${reg.exam_id}`}
                      </h3>
                      <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-2">
                        <span>
                          Status: <span className={statusTone(reg.status)}>{reg.status}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Admit Card:{' '}
                          <span className={statusTone(reg.admit_card_status)}>
                            {reg.admit_card_status}
                          </span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          Fee: ₹{reg.total_fee.toLocaleString('en-IN')}
                        </span>
                        {payment && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">
                              Gateway Ref: {payment.gateway_ref} ({payment.status})
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {reg.status === 'Confirmed' && (
                        <button
                          type="button"
                          onClick={() => setAckRegistrationId(reg.registration_id)}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md transition-colors inline-flex items-center gap-1.5"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Acknowledgement Slip
                        </button>
                      )}
                      {(reg.status === 'Pending Payment' || reg.status === 'Draft') && payment && (
                        <button
                          type="button"
                          onClick={() => openReconcileModal(reg)}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-md transition-colors inline-flex items-center gap-1.5"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          {reg.status === 'Pending Payment'
                            ? 'Check Status / Reconcile'
                            : 'Retry Gateway Payment'}
                        </button>
                      )}
                      {reg.status !== 'Cancelled' && db.policy.allow_student_cancellation && (
                        <button
                          type="button"
                          onClick={() => cancelRegistration(reg.registration_id)}
                          className="px-3 py-2 text-xs font-medium text-red-700 border border-red-200 hover:bg-red-50 rounded-md transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Selected Papers Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="text-slate-500 border-b border-slate-100">
                          <th className="py-2 pr-4 font-semibold">Code</th>
                          <th className="py-2 pr-4 font-semibold">Paper Title</th>
                          <th className="py-2 pr-4 text-right font-semibold">Credits</th>
                          <th className="py-2 text-right font-semibold">Fee</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {offerings.map((o) => (
                          <tr key={o.offering_id}>
                            <td className="py-2 pr-4 font-mono font-semibold text-[#0F294A]">
                              {o.paper.paper_code}
                            </td>
                            <td className="py-2 pr-4 text-slate-700">{o.paper.title}</td>
                            <td className="py-2 pr-4 font-mono text-right tabular-nums text-slate-600">
                              {o.paper.credits}
                            </td>
                            <td className="py-2 font-mono text-right tabular-nums text-slate-900">
                              ₹{o.fee.toLocaleString('en-IN')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 4: PROFILE & PASSWORD RESET */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0F294A]">
              Institutional Student Record (Synchronized from SIS)
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-2">
              <div className="border-b border-slate-100 pb-3">
                <dt className="text-xs text-slate-500">Full Name</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">{student.full_name}</dd>
              </div>
              <div className="border-b border-slate-100 pb-3">
                <dt className="text-xs text-slate-500">Roll Number (UNIQUE)</dt>
                <dd className="font-mono font-semibold text-[#0F294A] mt-0.5">{student.roll_no}</dd>
              </div>
              <div className="border-b border-slate-100 pb-3">
                <dt className="text-xs text-slate-500">Programme &amp; Semester</dt>
                <dd className="font-medium text-slate-900 mt-0.5">
                  {student.programme} · Semester {student.semester}
                </dd>
              </div>
              <div className="border-b border-slate-100 pb-3">
                <dt className="text-xs text-slate-500">Institutional Email</dt>
                <dd className="font-mono text-xs text-slate-800 mt-1">{student.email}</dd>
              </div>
              <div className="border-b border-slate-100 pb-3">
                <dt className="text-xs text-slate-500">Eligibility Status</dt>
                <dd className={`mt-0.5 ${statusTone(student.status)}`}>{student.status}</dd>
              </div>
              <div className="border-b border-slate-100 pb-3">
                <dt className="text-xs text-slate-500">Outstanding Dues / Waiver</dt>
                <dd className="font-mono text-slate-900 mt-0.5 tabular-nums">
                  ₹{student.dues_amount.toLocaleString('en-IN')} ·{' '}
                  {student.fee_waiver_approved ? 'Fee Waiver Approved' : 'Standard Fee'}
                </dd>
              </div>
            </dl>

            {studentExceptions.length > 0 && (
              <div className="pt-4 space-y-2">
                <h3 className="text-sm font-semibold text-[#0F294A]">
                  Submitted Exception Requests
                </h3>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-md">
                  {studentExceptions.map((ex) => (
                    <div key={ex.exception_id} className="p-3 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900">
                          #{ex.exception_id} · {ex.category}
                        </span>
                        <span className={statusTone(ex.status)}>{ex.status}</span>
                      </div>
                      <p className="text-slate-600">{ex.reason}</p>
                      {ex.review_note && (
                        <p className="text-slate-500">
                          Exam Cell Note ({ex.reviewed_by}): {ex.review_note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0F294A]">Update Account Password</h2>
            <p className="text-xs text-slate-500">
              Updates your synthetic demo credential and writes an audit trail entry (NFR-05).
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const res = resetPassword(student.roll_no, newPassword);
                if (res.ok) setNewPassword('');
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  required
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md transition-colors"
              >
                Save New Password
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SANDBOX PAYMENT GATEWAY MODAL (FR-06, TC-01, TC-05, TC-06, TC-08) */}
      {gatewayModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4 no-print">
          <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-bold text-[#0F294A]">
                  Authorised Sandbox Payment Gateway
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  PaymentGateway interface · Server-verified callback simulation · Zero credential storage
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setGatewayModal(null);
                  onChangeTab('registrations');
                }}
                className="p-1 text-slate-400 hover:text-slate-700 rounded"
                aria-label="Close gateway modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-200 rounded-md p-4">
              <div>
                <div className="text-slate-500">Registration ID</div>
                <div className="font-mono font-semibold text-slate-900 mt-0.5">
                  #{gatewayModal.registrationId}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Gateway Reference</div>
                <div className="font-mono font-semibold text-[#0F294A] mt-0.5 break-all">
                  {gatewayModal.gatewayRef}
                </div>
              </div>
              <div className="col-span-2 pt-2 border-t border-slate-200 flex items-center justify-between">
                <span className="text-slate-600">{gatewayModal.sessionName}</span>
                <span className="font-mono text-base font-bold text-[#0F294A] tabular-nums">
                  ₹{gatewayModal.amount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Sandbox Payment Channel (Display Label Only)
              </label>
              <select
                value={gatewayModal.methodLabel}
                onChange={(e) =>
                  setGatewayModal((prev) => (prev ? { ...prev, methodLabel: e.target.value } : null))
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="UPI Sandbox Gateway">UPI Sandbox Gateway</option>
                <option value="NetBanking Sandbox">NetBanking Sandbox</option>
                <option value="Debit/Credit Sandbox">Debit / Credit Card Sandbox</option>
              </select>
            </div>

            {gatewayModal.lastResult && (
              <div
                className={`p-3.5 rounded-md border text-xs space-y-1 ${
                  gatewayModal.lastResult.outcome === 'Success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : gatewayModal.lastResult.outcome === 'Pending'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                <div className="font-semibold">
                  Callback Outcome: {gatewayModal.lastResult.outcome}
                  {gatewayModal.lastResult.idempotent ? ' (Idempotent Duplicate Ignored)' : ''}
                </div>
                <div>{gatewayModal.lastResult.message}</div>
              </div>
            )}

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-700">
                Simulate Gateway Callback Response (Tests TC-01, TC-05, TC-06, TC-08):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  disabled={gatewayModal.processing}
                  onClick={() => triggerGatewayOutcome('Success')}
                  className="py-2.5 px-3 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors disabled:opacity-50"
                >
                  {gatewayModal.lastResult?.outcome === 'Success'
                    ? 'Replay Success (TC-08)'
                    : 'Verify Success (TC-01)'}
                </button>
                <button
                  type="button"
                  disabled={gatewayModal.processing}
                  onClick={() => triggerGatewayOutcome('Pending')}
                  className="py-2.5 px-3 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-md transition-colors disabled:opacity-50"
                >
                  Return Pending (TC-06)
                </button>
                <button
                  type="button"
                  disabled={gatewayModal.processing}
                  onClick={() => triggerGatewayOutcome('Failed')}
                  className="py-2.5 px-3 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors disabled:opacity-50"
                >
                  Return Failure (TC-05)
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200">
              <span className="text-xs text-slate-500 inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {gatewayModal.processing ? 'Verifying callback...' : 'Ready for callback'}
              </span>
              <div className="flex items-center gap-2">
                {gatewayModal.lastResult?.outcome === 'Success' && (
                  <button
                    type="button"
                    onClick={() => {
                      const regId = gatewayModal.registrationId;
                      setGatewayModal(null);
                      onChangeTab('registrations');
                      setAckRegistrationId(regId);
                    }}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md"
                  >
                    View Acknowledgement
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setGatewayModal(null);
                    onChangeTab('registrations');
                  }}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE OFFICIAL ACKNOWLEDGEMENT SLIP MODAL */}
      {ackReg && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-300 rounded-lg max-w-2xl w-full p-8 space-y-6 shadow-xl print-only-container my-8">
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#0F294A] pb-4">
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {db.policy.institution_name}
                </div>
                <h2 className="text-xl font-bold text-[#0F294A] mt-0.5">
                  Examination Registration Acknowledgement
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">{db.policy.department_name}</p>
              </div>
              <div className="text-right font-mono text-xs">
                <div className="font-bold text-[#0F294A]">REG-#{ackReg.registration_id}</div>
                <div className="text-emerald-700 font-semibold mt-0.5">{ackReg.status}</div>
              </div>
            </div>

            {(() => {
              const session = db.examSessions.find((e) => e.exam_id === ackReg.exam_id);
              const details = db.registrationDetails.filter(
                (d) => d.registration_id === ackReg.registration_id
              );
              const payment = db.payments
                .filter((p) => p.registration_id === ackReg.registration_id)
                .sort((a, b) => b.payment_id - a.payment_id)[0];

              return (
                <>
                  <dl className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <dt className="text-slate-500">Student Name</dt>
                      <dd className="font-semibold text-slate-900 mt-0.5">{student.full_name}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">University Roll Number</dt>
                      <dd className="font-mono font-semibold text-slate-900 mt-0.5">
                        {student.roll_no}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Programme &amp; Semester</dt>
                      <dd className="font-medium text-slate-900 mt-0.5">
                        {student.programme} · Semester {student.semester}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Examination Session</dt>
                      <dd className="font-medium text-slate-900 mt-0.5">
                        {session?.session_name}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Verified Payment Reference</dt>
                      <dd className="font-mono text-slate-900 mt-0.5">
                        {payment?.gateway_ref ?? 'N/A'} ({payment?.method_label ?? 'Verified'})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Admit-Card Status</dt>
                      <dd className={`mt-0.5 ${statusTone(ackReg.admit_card_status)}`}>
                        {ackReg.admit_card_status} (Controlled by Examination Cell)
                      </dd>
                    </div>
                  </dl>

                  <table className="w-full text-left border-collapse text-xs border border-slate-200">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                        <th className="py-2.5 px-3 font-semibold">Paper Code</th>
                        <th className="py-2.5 px-3 font-semibold">Paper Title</th>
                        <th className="py-2.5 px-3 text-right font-semibold">Credits</th>
                        <th className="py-2.5 px-3 text-right font-semibold">Fee</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {details.map((d) => {
                        const ep = db.examPapers.find((o) => o.offering_id === d.offering_id);
                        const paper = ep ? db.papers.find((p) => p.paper_id === ep.paper_id) : null;
                        if (!ep || !paper) return null;
                        return (
                          <tr key={d.detail_id}>
                            <td className="py-2 px-3 font-mono font-semibold text-[#0F294A]">
                              {paper.paper_code}
                            </td>
                            <td className="py-2 px-3 text-slate-800">{paper.title}</td>
                            <td className="py-2 px-3 font-mono text-right tabular-nums">
                              {paper.credits}
                            </td>
                            <td className="py-2 px-3 font-mono text-right tabular-nums">
                              ₹{ep.fee.toLocaleString('en-IN')}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-50 font-semibold border-t border-slate-200">
                        <td colSpan={3} className="py-2.5 px-3 text-right text-slate-700">
                          Total Verified Amount Paid
                        </td>
                        <td className="py-2.5 px-3 font-mono text-right tabular-nums text-[#0F294A]">
                          ₹{ackReg.total_fee.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    </tfoot>
                  </table>

                  <div className="text-xs text-slate-500 flex items-center justify-between border-t border-slate-200 pt-4">
                    <span>
                      Confirmed:{' '}
                      {ackReg.confirmed_at
                        ? new Date(ackReg.confirmed_at).toLocaleString('en-IN')
                        : 'Pending'}
                    </span>
                    <span>System-generated OERS acknowledgement</span>
                  </div>
                </>
              );
            })()}

            <div className="flex items-center justify-end gap-3 pt-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / Save PDF
              </button>
              <button
                type="button"
                onClick={() => setAckRegistrationId(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
