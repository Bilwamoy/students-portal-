export type UserRole = 'Student' | 'ExamCellStaff' | 'Administrator';

export type StudentStatus = 'Active' | 'Inactive' | 'On Hold';
export type ExamSessionStatus = 'Draft' | 'Open' | 'Closed';
export type RegistrationStatus = 'Draft' | 'Pending Payment' | 'Confirmed' | 'Cancelled';
export type AdmitCardStatus = 'Not Issued' | 'Eligible' | 'Issued';
export type PaymentStatus = 'Initiated' | 'Success' | 'Failed' | 'Pending' | 'Refunded';
export type ExceptionStatus = 'Pending' | 'Approved' | 'Rejected';

/**
 * Mirrors Appendix A: CREATE TABLE Student (...)
 */
export interface Student {
  student_id: number;
  roll_no: string; // UNIQUE NOT NULL
  full_name: string;
  email: string;
  programme: string;
  semester: number;
  status: StudentStatus;
  dues_amount: number;
  fee_waiver_approved: boolean;
  demo_password: string; // Synthetic demo credential only
}

/**
 * Experiment 5 & 8: StaffUser (ExamCellStaff / Administrator)
 */
export interface StaffUser {
  staff_id: number;
  employee_id: string; // UNIQUE NOT NULL
  full_name: string;
  email: string;
  role: 'ExamCellStaff' | 'Administrator';
  department: string;
  status: 'Active' | 'Inactive';
  demo_password: string;
}

/**
 * Mirrors Appendix A: CREATE TABLE ExamSession (...)
 */
export interface ExamSession {
  exam_id: number;
  session_name: string;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  registration_deadline: string; // YYYY-MM-DD
  status: ExamSessionStatus;
  late_fee_enabled: boolean;
  late_fee_amount: number;
}

/**
 * Mirrors Appendix A: CREATE TABLE Paper (...)
 */
export interface Paper {
  paper_id: number;
  paper_code: string; // UNIQUE NOT NULL
  title: string;
  credits: number;
  programme: string;
  semester: number;
}

/**
 * Mirrors Appendix A: CREATE TABLE ExamPaper (...)
 * Enforces UNIQUE(exam_id, paper_id)
 */
export interface ExamPaper {
  offering_id: number;
  exam_id: number; // FK -> ExamSession.exam_id
  paper_id: number; // FK -> Paper.paper_id
  fee: number;
  cohort_rule: string;
}

/**
 * Mirrors Appendix A: CREATE TABLE Registration (...)
 * Enforces UNIQUE(student_id, exam_id) for non-cancelled registrations
 */
export interface Registration {
  registration_id: number;
  student_id: number; // FK -> Student.student_id
  exam_id: number; // FK -> ExamSession.exam_id
  status: RegistrationStatus;
  total_fee: number;
  admit_card_status: AdmitCardStatus;
  created_at: string; // ISO timestamp
  confirmed_at?: string;
}

/**
 * Mirrors Appendix A: CREATE TABLE RegistrationDetail (...)
 * Enforces UNIQUE(registration_id, offering_id)
 */
export interface RegistrationDetail {
  detail_id: number;
  registration_id: number; // FK -> Registration.registration_id
  offering_id: number; // FK -> ExamPaper.offering_id
}

/**
 * Mirrors Appendix A: CREATE TABLE Payment (...)
 * Enforces UNIQUE(gateway_ref). Never stores card numbers, CVV, or UPI PINs.
 */
export interface Payment {
  payment_id: number;
  registration_id: number; // FK -> Registration.registration_id
  amount: number;
  gateway_ref: string; // UNIQUE
  status: PaymentStatus;
  method_label: string;
  paid_at: string | null;
}

export interface ExceptionRequest {
  exception_id: number;
  student_id: number;
  exam_id: number;
  category: 'Eligibility Override' | 'Fee Waiver' | 'Late Registration';
  reason: string;
  status: ExceptionStatus;
  created_at: string;
  reviewed_by?: string;
  review_note?: string;
}

export interface AuditLog {
  log_id: number;
  timestamp: string;
  actor_name: string;
  actor_role: UserRole | 'PaymentGateway' | 'System';
  action: string;
  entity_ref: string;
  details: string;
}

export interface PolicyConfig {
  institution_name: string;
  department_name: string;
  academic_scheme: string;
  min_papers_per_session: number;
  max_papers_per_session: number;
  allow_student_cancellation: boolean;
  default_paper_fee: number;
  simulated_today: string; // YYYY-MM-DD used for deterministic deadline checks
}

export interface OersDatabaseState {
  students: Student[];
  staffUsers: StaffUser[];
  examSessions: ExamSession[];
  papers: Paper[];
  examPapers: ExamPaper[];
  registrations: Registration[];
  registrationDetails: RegistrationDetail[];
  payments: Payment[];
  exceptions: ExceptionRequest[];
  auditLogs: AuditLog[];
  policy: PolicyConfig;
}

export interface AuthSession {
  role: UserRole;
  userId: number;
  identifier: string; // roll_no or employee_id
  fullName: string;
  email: string;
}

export interface EligibilityCheckItem {
  rule: string;
  passed: boolean;
  message: string;
}

export interface EligibilityResult {
  eligible: boolean;
  checks: EligibilityCheckItem[];
  blockingReason: string | null;
}

export interface PaperValidationResult {
  valid: boolean;
  errors: string[];
}

export interface FeeBreakdown {
  paperSubtotal: number;
  lateFee: number;
  waiverDiscount: number;
  payableAmount: number;
  isWaived: boolean;
}

export interface TestCaseResult {
  id: string;
  category: 'Appendix B System' | 'Appendix C Unit' | 'White-Box Branch' | 'Black-Box Boundary';
  scenario: string;
  expected: string;
  actual: string;
  passed: boolean;
  traceRef: string;
  durationMs: number;
}

export interface ToastNotification {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'warning' | 'error' | 'info';
}
