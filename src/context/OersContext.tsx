import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AdmitCardStatus,
  AuthSession,
  ExamPaper,
  ExamSession,
  ExceptionRequest,
  OersDatabaseState,
  Paper,
  PolicyConfig,
  Registration,
  StaffUser,
  Student,
  StudentStatus,
  ToastNotification,
  UserRole,
} from '../types/oers';
import { createSeedDatabase } from '../data/seedData';
import {
  EligibilityService,
  FeeService,
  PaymentCallbackPayload,
  PaymentGatewayService,
} from '../services/oersDomain';

const STORAGE_KEY = 'bwu_oers_pcc_csg791_db_v1';
const AUTH_STORAGE_KEY = 'bwu_oers_pcc_csg791_auth_v1';

export type WorkspaceMode = 'oers' | 'lab' | 'report';

interface OersContextValue {
  db: OersDatabaseState;
  auth: AuthSession | null;
  workspaceMode: WorkspaceMode;
  setWorkspaceMode: (mode: WorkspaceMode) => void;
  activeLabExp: number;
  setActiveLabExp: (exp: number) => void;
  toasts: ToastNotification[];
  dismissToast: (id: string) => void;
  notify: (title: string, description?: string, tone?: ToastNotification['tone']) => void;

  // Auth & Demo Role Switch
  loginWithCredentials: (identifier: string, password: string) => { ok: boolean; error?: string };
  quickSwitchRole: (preset: 'active-student' | 'ineligible-student' | 'waiver-student' | 'exam-cell' | 'admin') => void;
  logout: () => void;
  resetPassword: (identifier: string, newPassword: string) => { ok: boolean; message: string };
  resetDemoDatabase: () => void;

  // Student Registration & Sandbox Gateway
  initiateStudentRegistration: (
    studentId: number,
    examId: number,
    offeringIds: number[]
  ) => { ok: boolean; registration?: Registration; gatewayRef?: string; error?: string };
  completeSandboxPayment: (
    registrationId: number,
    payload: PaymentCallbackPayload
  ) => { ok: boolean; message: string; idempotentDuplicate?: boolean };
  confirmWaivedRegistration: (
    studentId: number,
    examId: number,
    offeringIds: number[]
  ) => { ok: boolean; registration?: Registration; error?: string };
  cancelRegistration: (registrationId: number) => { ok: boolean; message: string };
  submitExceptionRequest: (
    studentId: number,
    examId: number,
    category: ExceptionRequest['category'],
    reason: string
  ) => void;

  // Exam Cell Actions
  createExamSession: (session: Omit<ExamSession, 'exam_id'>) => void;
  updateExamSessionStatus: (examId: number, status: ExamSession['status']) => void;
  toggleExamSessionLateFee: (examId: number) => void;
  addPaperAndOffering: (
    paper: Omit<Paper, 'paper_id'>,
    examId: number,
    fee: number
  ) => { ok: boolean; message: string };
  attachPaperToSession: (examId: number, paperId: number, fee: number) => { ok: boolean; message: string };
  reviewExceptionRequest: (
    exceptionId: number,
    decision: 'Approved' | 'Rejected',
    note: string
  ) => void;
  updateAdmitCardStatus: (registrationId: number, status: AdmitCardStatus) => void;

  // Admin Actions
  createStudentAccount: (student: Omit<Student, 'student_id'>) => { ok: boolean; message: string };
  updateStudentRecord: (
    studentId: number,
    patch: Partial<Pick<Student, 'status' | 'dues_amount' | 'fee_waiver_approved' | 'semester'>>
  ) => void;
  createStaffAccount: (staff: Omit<StaffUser, 'staff_id'>) => { ok: boolean; message: string };
  updatePolicyConfig: (patch: Partial<PolicyConfig>) => void;
}

const OersContext = createContext<OersContextValue | null>(null);

function loadInitialDb(): OersDatabaseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as OersDatabaseState;
    }
  } catch {
    // Fallback to clean seed
  }
  return createSeedDatabase();
}

function loadInitialAuth(): AuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as AuthSession;
    }
  } catch {
    // Fallback to null
  }
  return null;
}

export function OersProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<OersDatabaseState>(loadInitialDb);
  const [auth, setAuth] = useState<AuthSession | null>(loadInitialAuth);
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('oers');
  const [activeLabExp, setActiveLabExp] = useState<number>(1);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota errors
    }
  }, [db]);

  useEffect(() => {
    try {
      if (auth) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [auth]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const notify = (
    title: string,
    description?: string,
    tone: ToastNotification['tone'] = 'info'
  ) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const appendAudit = (
    prev: OersDatabaseState,
    action: string,
    entity_ref: string,
    details: string,
    actorOverride?: { name: string; role: UserRole | 'PaymentGateway' | 'System' }
  ): OersDatabaseState['auditLogs'] => {
    const nextId = Math.max(0, ...prev.auditLogs.map((l) => l.log_id)) + 1;
    return [
      {
        log_id: nextId,
        timestamp: new Date().toISOString(),
        actor_name: actorOverride?.name ?? auth?.fullName ?? 'System',
        actor_role: actorOverride?.role ?? auth?.role ?? 'System',
        action,
        entity_ref,
        details,
      },
      ...prev.auditLogs,
    ];
  };

  const loginWithCredentials = (identifier: string, password: string) => {
    const cleanId = identifier.trim().toLowerCase();
    const student = db.students.find(
      (s) => s.roll_no.toLowerCase() === cleanId || s.email.toLowerCase() === cleanId
    );
    if (student) {
      if (student.demo_password !== password) {
        return { ok: false, error: 'Invalid institutional password. Use demo password "student123".' };
      }
      const session: AuthSession = {
        role: 'Student',
        userId: student.student_id,
        identifier: student.roll_no,
        fullName: student.full_name,
        email: student.email,
      };
      setAuth(session);
      setDb((prev) => ({
        ...prev,
        auditLogs: appendAudit(
          prev,
          'USER_LOGIN',
          `Student#${student.student_id}`,
          `Student ${student.roll_no} authenticated into OERS.`,
          { name: student.full_name, role: 'Student' }
        ),
      }));
      notify('Signed in as Student', `${student.full_name} (${student.roll_no})`, 'success');
      return { ok: true };
    }

    const staff = db.staffUsers.find(
      (st) => st.employee_id.toLowerCase() === cleanId || st.email.toLowerCase() === cleanId
    );
    if (staff) {
      if (staff.status !== 'Active') {
        return { ok: false, error: 'Staff account is inactive. Contact System Administrator.' };
      }
      if (staff.demo_password !== password) {
        return { ok: false, error: 'Invalid staff password. Use "staff123" or "admin123".' };
      }
      const session: AuthSession = {
        role: staff.role,
        userId: staff.staff_id,
        identifier: staff.employee_id,
        fullName: staff.full_name,
        email: staff.email,
      };
      setAuth(session);
      setDb((prev) => ({
        ...prev,
        auditLogs: appendAudit(
          prev,
          'USER_LOGIN',
          `StaffUser#${staff.staff_id}`,
          `${staff.role} ${staff.employee_id} authenticated into OERS.`,
          { name: staff.full_name, role: staff.role }
        ),
      }));
      notify(`Signed in as ${staff.role}`, `${staff.full_name} (${staff.employee_id})`, 'success');
      return { ok: true };
    }

    return { ok: false, error: 'Institutional ID not found. Use a demo account or quick role switcher.' };
  };

  const quickSwitchRole = (
    preset: 'active-student' | 'ineligible-student' | 'waiver-student' | 'exam-cell' | 'admin'
  ) => {
    setWorkspaceMode('oers');
    if (preset === 'active-student' || preset === 'ineligible-student' || preset === 'waiver-student') {
      const targetId = preset === 'active-student' ? 101 : preset === 'ineligible-student' ? 103 : 102;
      const student = db.students.find((s) => s.student_id === targetId) ?? db.students[0];
      const session: AuthSession = {
        role: 'Student',
        userId: student.student_id,
        identifier: student.roll_no,
        fullName: student.full_name,
        email: student.email,
      };
      setAuth(session);
      notify('Switched Demo Persona', `${student.full_name} (${student.roll_no}) · ${student.status}`, 'info');
      return;
    }

    const targetRole = preset === 'exam-cell' ? 'ExamCellStaff' : 'Administrator';
    const staff = db.staffUsers.find((st) => st.role === targetRole) ?? db.staffUsers[0];
    const session: AuthSession = {
      role: staff.role,
      userId: staff.staff_id,
      identifier: staff.employee_id,
      fullName: staff.full_name,
      email: staff.email,
    };
    setAuth(session);
    notify('Switched Demo Persona', `${staff.full_name} · ${staff.role}`, 'info');
  };

  const logout = () => {
    setAuth(null);
    setWorkspaceMode('oers');
    notify('Signed out', 'Your session has been closed.', 'info');
  };

  const resetPassword = (identifier: string, newPassword: string) => {
    if (newPassword.trim().length < 6) {
      return { ok: false, message: 'New password must be at least 6 characters long.' };
    }
    const cleanId = identifier.trim().toLowerCase();
    const student = db.students.find(
      (s) => s.roll_no.toLowerCase() === cleanId || s.email.toLowerCase() === cleanId
    );
    if (student) {
      setDb((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.student_id === student.student_id ? { ...s, demo_password: newPassword } : s
        ),
        auditLogs: appendAudit(
          prev,
          'PASSWORD_RESET',
          `Student#${student.student_id}`,
          `Password reset completed for ${student.roll_no}.`,
          { name: student.full_name, role: 'Student' }
        ),
      }));
      notify('Password Updated', `Institutional password updated for ${student.roll_no}.`, 'success');
      return { ok: true, message: `Password updated for ${student.roll_no}.` };
    }

    const staff = db.staffUsers.find(
      (st) => st.employee_id.toLowerCase() === cleanId || st.email.toLowerCase() === cleanId
    );
    if (staff) {
      setDb((prev) => ({
        ...prev,
        staffUsers: prev.staffUsers.map((st) =>
          st.staff_id === staff.staff_id ? { ...st, demo_password: newPassword } : st
        ),
        auditLogs: appendAudit(
          prev,
          'PASSWORD_RESET',
          `StaffUser#${staff.staff_id}`,
          `Password reset completed for ${staff.employee_id}.`,
          { name: staff.full_name, role: staff.role }
        ),
      }));
      notify('Password Updated', `Institutional password updated for ${staff.employee_id}.`, 'success');
      return { ok: true, message: `Password updated for ${staff.employee_id}.` };
    }

    return { ok: false, message: 'No matching Roll No, Employee ID, or institutional email found.' };
  };

  const resetDemoDatabase = () => {
    const fresh = createSeedDatabase();
    setDb(fresh);
    notify('Demo Data Restored', 'All OERS tables and audit logs reset to clean PCC-CSG791 baseline.', 'info');
  };

  const initiateStudentRegistration = (
    studentId: number,
    examId: number,
    offeringIds: number[]
  ) => {
    const student = db.students.find((s) => s.student_id === studentId);
    const session = db.examSessions.find((e) => e.exam_id === examId);
    if (!student || !session) {
      return { ok: false, error: 'Student or Examination Session not found.' };
    }

    const elig = EligibilityService.checkStudent(
      student,
      session,
      db.registrations,
      db.policy.simulated_today
    );
    if (!elig.eligible) {
      return { ok: false, error: elig.blockingReason ?? 'Student is not eligible.' };
    }

    const eligibleOfferings = EligibilityService.getEligibleOfferings(
      student,
      examId,
      db.examPapers,
      db.papers
    );
    const paperCheck = EligibilityService.validatePaperSet(offeringIds, eligibleOfferings, db.policy);
    if (!paperCheck.valid) {
      return { ok: false, error: paperCheck.errors[0] };
    }

    const selectedOfferings = eligibleOfferings.filter((o) => offeringIds.includes(o.offering_id));
    const breakdown = FeeService.calculateBreakdown(selectedOfferings, session, student);
    const nextRegId = Math.max(5000, ...db.registrations.map((r) => r.registration_id)) + 1;
    const nextDetailBase = Math.max(7000, ...db.registrationDetails.map((d) => d.detail_id));
    const nextPayId = Math.max(8000, ...db.payments.map((p) => p.payment_id)) + 1;
    const gatewayRef = PaymentGatewayService.generateGatewayRef(nextRegId, nextPayId);

    const newReg: Registration = {
      registration_id: nextRegId,
      student_id: studentId,
      exam_id: examId,
      status: 'Draft',
      total_fee: breakdown.payableAmount,
      admit_card_status: 'Not Issued',
      created_at: new Date().toISOString(),
    };

    const newDetails = selectedOfferings.map((o, idx) => ({
      detail_id: nextDetailBase + idx + 1,
      registration_id: nextRegId,
      offering_id: o.offering_id,
    }));

    const initiatedPayment = {
      payment_id: nextPayId,
      registration_id: nextRegId,
      amount: breakdown.payableAmount,
      gateway_ref: gatewayRef,
      status: 'Initiated' as const,
      method_label: 'Sandbox Gateway Checkout',
      paid_at: null,
    };

    setDb((prev) => ({
      ...prev,
      registrations: [...prev.registrations, newReg],
      registrationDetails: [...prev.registrationDetails, ...newDetails],
      payments: [...prev.payments, initiatedPayment],
      auditLogs: appendAudit(
        prev,
        'PAYMENT_INITIATED',
        `Registration#${nextRegId}`,
        `Initiated payment ${gatewayRef} for ₹${breakdown.payableAmount} (${selectedOfferings.length} papers).`
      ),
    }));

    return { ok: true, registration: newReg, gatewayRef };
  };

  const confirmWaivedRegistration = (
    studentId: number,
    examId: number,
    offeringIds: number[]
  ) => {
    const student = db.students.find((s) => s.student_id === studentId);
    const session = db.examSessions.find((e) => e.exam_id === examId);
    if (!student || !session) {
      return { ok: false, error: 'Student or Examination Session not found.' };
    }
    if (!student.fee_waiver_approved) {
      return { ok: false, error: 'Approved institutional fee waiver is required.' };
    }
    const elig = EligibilityService.checkStudent(
      student,
      session,
      db.registrations,
      db.policy.simulated_today
    );
    if (!elig.eligible) {
      return { ok: false, error: elig.blockingReason ?? 'Not eligible.' };
    }
    const eligibleOfferings = EligibilityService.getEligibleOfferings(
      student,
      examId,
      db.examPapers,
      db.papers
    );
    const paperCheck = EligibilityService.validatePaperSet(offeringIds, eligibleOfferings, db.policy);
    if (!paperCheck.valid) {
      return { ok: false, error: paperCheck.errors[0] };
    }

    const nowIso = new Date().toISOString();
    const nextRegId = Math.max(5000, ...db.registrations.map((r) => r.registration_id)) + 1;
    const nextDetailBase = Math.max(7000, ...db.registrationDetails.map((d) => d.detail_id));
    const nextPayId = Math.max(8000, ...db.payments.map((p) => p.payment_id)) + 1;

    const newReg: Registration = {
      registration_id: nextRegId,
      student_id: studentId,
      exam_id: examId,
      status: 'Confirmed',
      total_fee: 0,
      admit_card_status: 'Eligible',
      created_at: nowIso,
      confirmed_at: nowIso,
    };

    const newDetails = offeringIds.map((offering_id, idx) => ({
      detail_id: nextDetailBase + idx + 1,
      registration_id: nextRegId,
      offering_id,
    }));

    setDb((prev) => ({
      ...prev,
      registrations: [...prev.registrations, newReg],
      registrationDetails: [...prev.registrationDetails, ...newDetails],
      payments: [
        ...prev.payments,
        {
          payment_id: nextPayId,
          registration_id: nextRegId,
          amount: 0,
          gateway_ref: `WAIVER-BWU-${nextRegId}`,
          status: 'Success',
          method_label: 'Approved Fee Waiver',
          paid_at: nowIso,
        },
      ],
      auditLogs: appendAudit(
        prev,
        'REGISTRATION_CONFIRMED_WAIVER',
        `Registration#${nextRegId}`,
        `Registration confirmed under approved fee-waiver workflow (${offeringIds.length} papers).`
      ),
    }));

    notify('Registration Confirmed', `Waiver registration #${nextRegId} confirmed.`, 'success');
    return { ok: true, registration: newReg };
  };

  const completeSandboxPayment = (registrationId: number, payload: PaymentCallbackPayload) => {
    const registration = db.registrations.find((r) => r.registration_id === registrationId);
    if (!registration) {
      return { ok: false, message: 'Registration record not found.' };
    }

    const nowIso = new Date().toISOString();
    const verification = PaymentGatewayService.verifyCallback(
      db.payments,
      registration,
      payload,
      nowIso
    );

    setDb((prev) => {
      const paymentExists = prev.payments.some((p) => p.gateway_ref === verification.payment.gateway_ref);
      const nextPayments = paymentExists
        ? prev.payments.map((p) =>
            p.gateway_ref === verification.payment.gateway_ref ? verification.payment : p
          )
        : [...prev.payments, verification.payment];

      const nextRegistrations = prev.registrations.map((r) =>
        r.registration_id === registrationId
          ? {
              ...r,
              status: verification.registrationStatus,
              admit_card_status: verification.admitCardStatus,
              confirmed_at:
                verification.registrationStatus === 'Confirmed'
                  ? r.confirmed_at ?? nowIso
                  : r.confirmed_at,
            }
          : r
      );

      return {
        ...prev,
        payments: nextPayments,
        registrations: nextRegistrations,
        auditLogs: appendAudit(
          prev,
          verification.idempotentDuplicate
            ? 'PAYMENT_CALLBACK_IDEMPOTENT'
            : `PAYMENT_${payload.outcome.toUpperCase()}`,
          `Payment#${verification.payment.payment_id}`,
          verification.message,
          { name: 'Sandbox Payment Gateway', role: 'PaymentGateway' }
        ),
      };
    });

    notify(
      verification.idempotentDuplicate
        ? 'Idempotent Callback Handled'
        : payload.outcome === 'Success'
          ? 'Payment Verified & Confirmed'
          : payload.outcome === 'Pending'
            ? 'Payment Pending Verification'
            : 'Payment Failed',
      verification.message,
      payload.outcome === 'Success' ? 'success' : payload.outcome === 'Pending' ? 'warning' : 'error'
    );

    return {
      ok: true,
      message: verification.message,
      idempotentDuplicate: verification.idempotentDuplicate,
    };
  };

  const cancelRegistration = (registrationId: number) => {
    if (!db.policy.allow_student_cancellation && auth?.role === 'Student') {
      return { ok: false, message: 'Institutional policy currently disables self-service cancellation.' };
    }
    const reg = db.registrations.find((r) => r.registration_id === registrationId);
    if (!reg) return { ok: false, message: 'Registration not found.' };

    setDb((prev) => ({
      ...prev,
      registrations: prev.registrations.map((r) =>
        r.registration_id === registrationId
          ? { ...r, status: 'Cancelled', admit_card_status: 'Not Issued' }
          : r
      ),
      payments: prev.payments.map((p) =>
        p.registration_id === registrationId && p.status === 'Success' && p.amount > 0
          ? { ...p, status: 'Refunded' }
          : p
      ),
      auditLogs: appendAudit(
        prev,
        'REGISTRATION_CANCELLED',
        `Registration#${registrationId}`,
        `Registration cancelled; paid transactions marked Refunded where applicable.`
      ),
    }));
    notify('Registration Cancelled', `Registration #${registrationId} has been cancelled.`, 'warning');
    return { ok: true, message: `Registration #${registrationId} cancelled.` };
  };

  const submitExceptionRequest = (
    studentId: number,
    examId: number,
    category: ExceptionRequest['category'],
    reason: string
  ) => {
    const nextId = Math.max(900, ...db.exceptions.map((e) => e.exception_id)) + 1;
    setDb((prev) => ({
      ...prev,
      exceptions: [
        {
          exception_id: nextId,
          student_id: studentId,
          exam_id: examId,
          category,
          reason: reason.trim(),
          status: 'Pending',
          created_at: new Date().toISOString(),
        },
        ...prev.exceptions,
      ],
      auditLogs: appendAudit(
        prev,
        'EXCEPTION_SUBMITTED',
        `Exception#${nextId}`,
        `Student #${studentId} submitted ${category} request for ExamSession#${examId}.`
      ),
    }));
    notify('Exception Request Submitted', 'Routed to Examination Cell Staff for verification.', 'success');
  };

  const createExamSession = (session: Omit<ExamSession, 'exam_id'>) => {
    const nextId = Math.max(0, ...db.examSessions.map((e) => e.exam_id)) + 1;
    setDb((prev) => ({
      ...prev,
      examSessions: [{ ...session, exam_id: nextId }, ...prev.examSessions],
      auditLogs: appendAudit(
        prev,
        'SESSION_CREATED',
        `ExamSession#${nextId}`,
        `Created session "${session.session_name}" (${session.status}, deadline ${session.registration_deadline}).`
      ),
    }));
    notify('Exam Session Created', session.session_name, 'success');
  };

  const updateExamSessionStatus = (examId: number, status: ExamSession['status']) => {
    setDb((prev) => ({
      ...prev,
      examSessions: prev.examSessions.map((e) => (e.exam_id === examId ? { ...e, status } : e)),
      auditLogs: appendAudit(
        prev,
        'SESSION_STATUS_UPDATED',
        `ExamSession#${examId}`,
        `Changed session status to ${status}.`
      ),
    }));
    notify('Session Status Updated', `ExamSession #${examId} is now ${status}.`, 'info');
  };

  const toggleExamSessionLateFee = (examId: number) => {
    setDb((prev) => {
      const target = prev.examSessions.find((e) => e.exam_id === examId);
      const nextVal = target ? !target.late_fee_enabled : false;
      return {
        ...prev,
        examSessions: prev.examSessions.map((e) =>
          e.exam_id === examId ? { ...e, late_fee_enabled: nextVal } : e
        ),
        auditLogs: appendAudit(
          prev,
          'LATE_FEE_TOGGLED',
          `ExamSession#${examId}`,
          `Late fee rule set to ${nextVal ? 'Enabled' : 'Disabled'}.`
        ),
      };
    });
  };

  const addPaperAndOffering = (paper: Omit<Paper, 'paper_id'>, examId: number, fee: number) => {
    const codeExists = db.papers.some(
      (p) => p.paper_code.toLowerCase() === paper.paper_code.trim().toLowerCase()
    );
    if (codeExists) {
      return { ok: false, message: `Paper code ${paper.paper_code} already exists (UNIQUE constraint).` };
    }
    if (fee < 0) {
      return { ok: false, message: 'Paper fee cannot be negative.' };
    }
    const nextPaperId = Math.max(0, ...db.papers.map((p) => p.paper_id)) + 1;
    const nextOfferingId = Math.max(1000, ...db.examPapers.map((ep) => ep.offering_id)) + 1;

    setDb((prev) => ({
      ...prev,
      papers: [...prev.papers, { ...paper, paper_id: nextPaperId, paper_code: paper.paper_code.trim().toUpperCase() }],
      examPapers: [
        ...prev.examPapers,
        {
          offering_id: nextOfferingId,
          exam_id: examId,
          paper_id: nextPaperId,
          fee,
          cohort_rule: `${paper.programme} · Sem ${paper.semester}`,
        },
      ],
      auditLogs: appendAudit(
        prev,
        'PAPER_OFFERING_ADDED',
        `ExamPaper#${nextOfferingId}`,
        `Added ${paper.paper_code.toUpperCase()} (${paper.title}) to ExamSession#${examId} at ₹${fee}.`
      ),
    }));
    notify('Paper Offering Added', `${paper.paper_code.toUpperCase()} added to session.`, 'success');
    return { ok: true, message: 'Paper added to catalogue and session.' };
  };

  const attachPaperToSession = (examId: number, paperId: number, fee: number) => {
    const duplicate = db.examPapers.some((ep) => ep.exam_id === examId && ep.paper_id === paperId);
    if (duplicate) {
      return { ok: false, message: 'Paper is already offered in this exam session (UNIQUE constraint).' };
    }
    const paper = db.papers.find((p) => p.paper_id === paperId);
    if (!paper) return { ok: false, message: 'Paper not found.' };
    const nextOfferingId = Math.max(1000, ...db.examPapers.map((ep) => ep.offering_id)) + 1;
    setDb((prev) => ({
      ...prev,
      examPapers: [
        ...prev.examPapers,
        {
          offering_id: nextOfferingId,
          exam_id: examId,
          paper_id: paperId,
          fee,
          cohort_rule: `${paper.programme} · Sem ${paper.semester}`,
        },
      ],
      auditLogs: appendAudit(
        prev,
        'OFFERING_MAPPED',
        `ExamPaper#${nextOfferingId}`,
        `Mapped ${paper.paper_code} to ExamSession#${examId} with fee ₹${fee}.`
      ),
    }));
    notify('Paper Mapped', `${paper.paper_code} linked to ExamSession#${examId}.`, 'success');
    return { ok: true, message: 'Paper mapped to exam session.' };
  };

  const reviewExceptionRequest = (
    exceptionId: number,
    decision: 'Approved' | 'Rejected',
    note: string
  ) => {
    const req = db.exceptions.find((e) => e.exception_id === exceptionId);
    if (!req) return;

    setDb((prev) => {
      let nextStudents = prev.students;
      if (decision === 'Approved') {
        nextStudents = prev.students.map((s) => {
          if (s.student_id !== req.student_id) return s;
          if (req.category === 'Fee Waiver') {
            return { ...s, fee_waiver_approved: true };
          }
          if (req.category === 'Eligibility Override') {
            return { ...s, status: 'Active' as StudentStatus, dues_amount: 0 };
          }
          return s;
        });
      }

      return {
        ...prev,
        students: nextStudents,
        exceptions: prev.exceptions.map((e) =>
          e.exception_id === exceptionId
            ? {
                ...e,
                status: decision,
                reviewed_by: auth?.fullName ?? 'Examination Cell',
                review_note: note.trim() || `${decision} by Examination Cell Staff`,
              }
            : e
        ),
        auditLogs: appendAudit(
          prev,
          `EXCEPTION_${decision.toUpperCase()}`,
          `Exception#${exceptionId}`,
          `${decision} ${req.category} for Student#${req.student_id}. ${note}`
        ),
      };
    });
    notify(`Exception ${decision}`, `Request #${exceptionId} marked as ${decision}.`, decision === 'Approved' ? 'success' : 'warning');
  };

  const updateAdmitCardStatus = (registrationId: number, status: AdmitCardStatus) => {
    setDb((prev) => ({
      ...prev,
      registrations: prev.registrations.map((r) =>
        r.registration_id === registrationId ? { ...r, admit_card_status: status } : r
      ),
      auditLogs: appendAudit(
        prev,
        'ADMIT_CARD_STATUS_UPDATED',
        `Registration#${registrationId}`,
        `Admit-card status updated to ${status}.`
      ),
    }));
    notify('Admit-Card Status Updated', `Registration #${registrationId} -> ${status}`, 'info');
  };

  const createStudentAccount = (student: Omit<Student, 'student_id'>) => {
    const exists = db.students.some(
      (s) => s.roll_no.toLowerCase() === student.roll_no.trim().toLowerCase()
    );
    if (exists) {
      return { ok: false, message: `Roll number ${student.roll_no} already exists.` };
    }
    const nextId = Math.max(100, ...db.students.map((s) => s.student_id)) + 1;
    setDb((prev) => ({
      ...prev,
      students: [{ ...student, student_id: nextId, roll_no: student.roll_no.trim().toUpperCase() }, ...prev.students],
      auditLogs: appendAudit(
        prev,
        'STUDENT_CREATED',
        `Student#${nextId}`,
        `Created student account ${student.roll_no.toUpperCase()} (${student.programme} Sem ${student.semester}).`
      ),
    }));
    notify('Student Created', `${student.full_name} (${student.roll_no.toUpperCase()})`, 'success');
    return { ok: true, message: 'Student created.' };
  };

  const updateStudentRecord = (
    studentId: number,
    patch: Partial<Pick<Student, 'status' | 'dues_amount' | 'fee_waiver_approved' | 'semester'>>
  ) => {
    setDb((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.student_id === studentId ? { ...s, ...patch } : s)),
      auditLogs: appendAudit(
        prev,
        'STUDENT_UPDATED',
        `Student#${studentId}`,
        `Updated student fields: ${JSON.stringify(patch)}`
      ),
    }));
    notify('Student Record Updated', `Student #${studentId} updated.`, 'info');
  };

  const createStaffAccount = (staff: Omit<StaffUser, 'staff_id'>) => {
    const exists = db.staffUsers.some(
      (st) => st.employee_id.toLowerCase() === staff.employee_id.trim().toLowerCase()
    );
    if (exists) {
      return { ok: false, message: `Employee ID ${staff.employee_id} already exists.` };
    }
    const nextId = Math.max(200, ...db.staffUsers.map((st) => st.staff_id)) + 1;
    setDb((prev) => ({
      ...prev,
      staffUsers: [
        { ...staff, staff_id: nextId, employee_id: staff.employee_id.trim().toUpperCase() },
        ...prev.staffUsers,
      ],
      auditLogs: appendAudit(
        prev,
        'STAFF_CREATED',
        `StaffUser#${nextId}`,
        `Created ${staff.role} account ${staff.employee_id.toUpperCase()}.`
      ),
    }));
    notify('Staff Account Created', `${staff.full_name} (${staff.role})`, 'success');
    return { ok: true, message: 'Staff account created.' };
  };

  const updatePolicyConfig = (patch: Partial<PolicyConfig>) => {
    setDb((prev) => ({
      ...prev,
      policy: { ...prev.policy, ...patch },
      auditLogs: appendAudit(
        prev,
        'POLICY_UPDATED',
        'PolicyConfig',
        `Updated institutional rules: ${JSON.stringify(patch)}`
      ),
    }));
    notify('Policy Saved', 'Institutional examination rules updated.', 'success');
  };

  return (
    <OersContext.Provider
      value={{
        db,
        auth,
        workspaceMode,
        setWorkspaceMode,
        activeLabExp,
        setActiveLabExp,
        toasts,
        dismissToast,
        notify,
        loginWithCredentials,
        quickSwitchRole,
        logout,
        resetPassword,
        resetDemoDatabase,
        initiateStudentRegistration,
        completeSandboxPayment,
        confirmWaivedRegistration,
        cancelRegistration,
        submitExceptionRequest,
        createExamSession,
        updateExamSessionStatus,
        toggleExamSessionLateFee,
        addPaperAndOffering,
        attachPaperToSession,
        reviewExceptionRequest,
        updateAdmitCardStatus,
        createStudentAccount,
        updateStudentRecord,
        createStaffAccount,
        updatePolicyConfig,
      }}
    >
      {children}
    </OersContext.Provider>
  );
}

export function useOers() {
  const ctx = useContext(OersContext);
  if (!ctx) {
    throw new Error('useOers must be used inside OersProvider');
  }
  return ctx;
}
