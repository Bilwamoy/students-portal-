import {
  EligibilityCheckItem,
  EligibilityResult,
  ExamPaper,
  ExamSession,
  FeeBreakdown,
  OersDatabaseState,
  Paper,
  PaperValidationResult,
  Payment,
  PolicyConfig,
  Registration,
  Student,
  TestCaseResult,
} from '../types/oers';
import { createSeedDatabase } from '../data/seedData';

/**
 * Appendix C Unit Function: is_registration_open(today, deadline)
 * Works with comparable ISO date strings (YYYY-MM-DD) or numeric day values.
 */
export function isRegistrationOpen(today: string | number, deadline: string | number): boolean {
  return today <= deadline;
}

/**
 * Appendix C Unit Function: calculate_total_fee(selected_paper_fees)
 * Validates non-empty paper selection and non-negative fees.
 */
export function calculateTotalFee(selectedPaperFees: number[]): number {
  if (!selectedPaperFees || selectedPaperFees.length === 0) {
    throw new Error('Select at least one paper');
  }
  if (selectedPaperFees.some((fee) => fee < 0 || Number.isNaN(fee))) {
    throw new Error('Fee cannot be negative');
  }
  return selectedPaperFees.reduce((sum, fee) => sum + fee, 0);
}

/**
 * Experiment 8 Interface: EligibilityService
 * Contract: checkStudent() and validatePaperSet()
 */
export const EligibilityService = {
  checkStudent(
    student: Student,
    session: ExamSession,
    existingRegistrations: Registration[],
    todayIso: string
  ): EligibilityResult {
    const checks: EligibilityCheckItem[] = [];

    // 1. Active status check (TC-02)
    const isActive = student.status === 'Active';
    checks.push({
      rule: 'Student Active Status',
      passed: isActive,
      message: isActive
        ? `Student ${student.roll_no} is Active in institutional records.`
        : `Student status is "${student.status}". Only Active students may register.`,
    });

    // 2. Dues / financial hold check
    const noDues = student.dues_amount <= 0;
    checks.push({
      rule: 'Institutional Dues & Holds',
      passed: noDues,
      message: noDues
        ? 'No outstanding tuition or library holds.'
        : `Pending institutional dues of ₹${student.dues_amount.toLocaleString('en-IN')} must be cleared or overridden by Exam Cell.`,
    });

    // 3. Session open status & deadline check (TC-03)
    const isPublishedOpen = session.status === 'Open';
    const withinDeadline = isRegistrationOpen(todayIso, session.registration_deadline);
    const windowValid = isPublishedOpen && withinDeadline;
    checks.push({
      rule: 'Registration Window & Deadline',
      passed: windowValid,
      message: windowValid
        ? `Session is Open (deadline ${session.registration_deadline}; today ${todayIso}).`
        : !isPublishedOpen
          ? `Session status is "${session.status}" and is not accepting registrations.`
          : `Registration deadline (${session.registration_deadline}) has passed as of ${todayIso}.`,
    });

    // 4. Duplicate registration check (TC-07: UNIQUE(student_id, exam_id))
    const existingActive = existingRegistrations.find(
      (reg) =>
        reg.student_id === student.student_id &&
        reg.exam_id === session.exam_id &&
        reg.status !== 'Cancelled'
    );
    const noDuplicate = !existingActive;
    checks.push({
      rule: 'Duplicate Registration Prevention',
      passed: noDuplicate,
      message: noDuplicate
        ? 'No prior active registration found for this examination session.'
        : `Duplicate registration blocked: Registration #${existingActive.registration_id} already exists (${existingActive.status}).`,
    });

    const firstFailed = checks.find((c) => !c.passed);
    return {
      eligible: checks.every((c) => c.passed),
      checks,
      blockingReason: firstFailed ? firstFailed.message : null,
    };
  },

  getEligibleOfferings(
    student: Student,
    sessionId: number,
    examPapers: ExamPaper[],
    papers: Paper[]
  ): Array<ExamPaper & { paper: Paper }> {
    return examPapers
      .filter((ep) => ep.exam_id === sessionId)
      .map((ep) => {
        const paper = papers.find((p) => p.paper_id === ep.paper_id);
        return paper ? { ...ep, paper } : null;
      })
      .filter((item): item is ExamPaper & { paper: Paper } => {
        if (!item) return false;
        return (
          item.paper.programme === student.programme &&
          item.paper.semester === student.semester
        );
      });
  },

  validatePaperSet(
    selectedOfferingIds: number[],
    eligibleOfferings: Array<ExamPaper & { paper: Paper }>,
    policy: PolicyConfig
  ): PaperValidationResult {
    const errors: string[] = [];
    const uniqueIds = Array.from(new Set(selectedOfferingIds));

    if (uniqueIds.length === 0) {
      errors.push('Select at least one eligible paper before proceeding to payment.');
    }
    if (uniqueIds.length > 0 && uniqueIds.length < policy.min_papers_per_session) {
      errors.push(`Minimum ${policy.min_papers_per_session} paper(s) required for registration.`);
    }
    if (uniqueIds.length > policy.max_papers_per_session) {
      errors.push(`Maximum ${policy.max_papers_per_session} papers allowed per session.`);
    }

    const eligibleIdSet = new Set(eligibleOfferings.map((o) => o.offering_id));
    const invalidSelection = uniqueIds.filter((id) => !eligibleIdSet.has(id));
    if (invalidSelection.length > 0) {
      errors.push('Selection contains paper offerings outside the student programme/semester cohort.');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  },
};

/**
 * Experiment 11 Traceability: FeeService (FR-05)
 */
export const FeeService = {
  calculateBreakdown(
    selectedOfferings: ExamPaper[],
    session: ExamSession,
    student: Student
  ): FeeBreakdown {
    const paperSubtotal = calculateTotalFee(selectedOfferings.map((o) => o.fee));
    const lateFee = session.late_fee_enabled ? session.late_fee_amount : 0;
    const grossTotal = paperSubtotal + lateFee;

    if (student.fee_waiver_approved) {
      return {
        paperSubtotal,
        lateFee,
        waiverDiscount: grossTotal,
        payableAmount: 0,
        isWaived: true,
      };
    }

    return {
      paperSubtotal,
      lateFee,
      waiverDiscount: 0,
      payableAmount: grossTotal,
      isWaived: false,
    };
  },
};

/**
 * Experiment 8 Interface: PaymentGateway (FR-06)
 * Implements initiatePayment() and idempotent verifyPayment()
 */
export interface PaymentCallbackPayload {
  gateway_ref: string;
  outcome: 'Success' | 'Failed' | 'Pending';
  method_label: string;
}

export interface PaymentVerificationResult {
  payment: Payment;
  registrationStatus: Registration['status'];
  admitCardStatus: Registration['admit_card_status'];
  idempotentDuplicate: boolean;
  message: string;
}

export const PaymentGatewayService = {
  generateGatewayRef(registrationId: number, sequence: number): string {
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    return `PG-BWU-${stamp}-${registrationId}-${sequence}`;
  },

  /**
   * Idempotent gateway verification (TC-05, TC-06, TC-08).
   * If a verified Success payment with the same gateway_ref already exists,
   * returns cleanly without creating duplicate payments or mutating confirmed state.
   */
  verifyCallback(
    existingPayments: Payment[],
    registration: Registration,
    payload: PaymentCallbackPayload,
    nowIso: string
  ): PaymentVerificationResult {
    const existingByRef = existingPayments.find((p) => p.gateway_ref === payload.gateway_ref);

    // TC-08: Idempotent duplicate callback handling
    if (existingByRef && existingByRef.status === 'Success' && payload.outcome === 'Success') {
      return {
        payment: existingByRef,
        registrationStatus: 'Confirmed',
        admitCardStatus: registration.admit_card_status === 'Issued' ? 'Issued' : 'Eligible',
        idempotentDuplicate: true,
        message: `Idempotent callback ignored: ${payload.gateway_ref} was already verified as Success.`,
      };
    }

    const updatedPayment: Payment = existingByRef
      ? {
          ...existingByRef,
          status: payload.outcome,
          method_label: payload.method_label,
          paid_at: payload.outcome === 'Success' ? nowIso : existingByRef.paid_at,
        }
      : {
          payment_id: Math.max(8000, ...existingPayments.map((p) => p.payment_id)) + 1,
          registration_id: registration.registration_id,
          amount: registration.total_fee,
          gateway_ref: payload.gateway_ref,
          status: payload.outcome,
          method_label: payload.method_label,
          paid_at: payload.outcome === 'Success' ? nowIso : null,
        };

    if (payload.outcome === 'Success') {
      return {
        payment: updatedPayment,
        registrationStatus: 'Confirmed',
        admitCardStatus: 'Eligible',
        idempotentDuplicate: false,
        message: `Payment verified (${payload.gateway_ref}). Registration #${registration.registration_id} is now Confirmed.`,
      };
    }

    if (payload.outcome === 'Pending') {
      return {
        payment: updatedPayment,
        registrationStatus: 'Pending Payment',
        admitCardStatus: 'Not Issued',
        idempotentDuplicate: false,
        message: `Payment ${payload.gateway_ref} is Pending gateway settlement. Registration is NOT confirmed yet.`,
      };
    }

    // Failed outcome (TC-05): never confirm registration
    return {
      payment: updatedPayment,
      registrationStatus: 'Draft',
      admitCardStatus: 'Not Issued',
      idempotentDuplicate: false,
      message: `Payment ${payload.gateway_ref} failed at gateway. Registration remains unconfirmed.`,
    };
  },
};

/**
 * Experiment 15 Live Test Runner:
 * Executes Appendix B (TC-01 to TC-08), Appendix C Unit Tests, White-Box, and Black-Box tests
 * directly against the real domain service functions above.
 */
export function runAutomatedTestSuite(): TestCaseResult[] {
  const results: TestCaseResult[] = [];
  const seed: OersDatabaseState = createSeedDatabase();
  const activeStudent = seed.students.find((s) => s.student_id === 101)!;
  const inactiveStudent = seed.students.find((s) => s.student_id === 103)!;
  const openSession = seed.examSessions.find((e) => e.exam_id === 1)!;
  const closedSession = seed.examSessions.find((e) => e.exam_id === 2)!;
  const eligibleOfferings = EligibilityService.getEligibleOfferings(
    activeStudent,
    openSession.exam_id,
    seed.examPapers,
    seed.papers
  );

  const runCase = (
    id: string,
    category: TestCaseResult['category'],
    scenario: string,
    expected: string,
    traceRef: string,
    fn: () => { passed: boolean; actual: string }
  ) => {
    const start = performance.now();
    try {
      const outcome = fn();
      results.push({
        id,
        category,
        scenario,
        expected,
        actual: outcome.actual,
        passed: outcome.passed,
        traceRef,
        durationMs: Number((performance.now() - start).toFixed(2)),
      });
    } catch (err) {
      results.push({
        id,
        category,
        scenario,
        expected,
        actual: `Unexpected exception: ${err instanceof Error ? err.message : String(err)}`,
        passed: false,
        traceRef,
        durationMs: Number((performance.now() - start).toFixed(2)),
      });
    }
  };

  // Appendix B: TC-01
  runCase(
    'TC-01',
    'Appendix B System',
    'Active student; valid session; valid papers; payment success',
    'Registration confirmed and acknowledgement generated',
    'FR-01, FR-03, FR-05, FR-06',
    () => {
      const elig = EligibilityService.checkStudent(
        activeStudent,
        openSession,
        seed.registrations,
        '2026-12-11'
      );
      const selected = eligibleOfferings.slice(0, 3);
      const paperVal = EligibilityService.validatePaperSet(
        selected.map((o) => o.offering_id),
        eligibleOfferings,
        seed.policy
      );
      const fee = FeeService.calculateBreakdown(selected, openSession, activeStudent);
      const draftReg: Registration = {
        registration_id: 9001,
        student_id: activeStudent.student_id,
        exam_id: openSession.exam_id,
        status: 'Draft',
        total_fee: fee.payableAmount,
        admit_card_status: 'Not Issued',
        created_at: '2026-12-11T10:00:00Z',
      };
      const verified = PaymentGatewayService.verifyCallback(
        [],
        draftReg,
        { gateway_ref: 'PG-TEST-TC01', outcome: 'Success', method_label: 'UPI Sandbox' },
        '2026-12-11T10:01:00Z'
      );
      const passed =
        elig.eligible &&
        paperVal.valid &&
        fee.payableAmount === 1500 &&
        verified.registrationStatus === 'Confirmed';
      return {
        passed,
        actual: `Eligible=${elig.eligible}, Fee=₹${fee.payableAmount}, RegStatus=${verified.registrationStatus}`,
      };
    }
  );

  // Appendix B: TC-02
  runCase(
    'TC-02',
    'Appendix B System',
    'Inactive student attempts registration',
    'Registration blocked with reason',
    'FR-03 (TC-ELIG-02)',
    () => {
      const elig = EligibilityService.checkStudent(
        inactiveStudent,
        openSession,
        seed.registrations,
        '2026-12-11'
      );
      return {
        passed: !elig.eligible && Boolean(elig.blockingReason?.includes('Inactive')),
        actual: `Eligible=${elig.eligible}; Reason="${elig.blockingReason}"`,
      };
    }
  );

  // Appendix B: TC-03
  runCase(
    'TC-03',
    'Appendix B System',
    'Registration submitted after deadline',
    'Submission blocked',
    'FR-02, FR-03',
    () => {
      const elig = EligibilityService.checkStudent(
        activeStudent,
        openSession,
        seed.registrations,
        '2026-12-29'
      );
      const closedCheck = EligibilityService.checkStudent(
        activeStudent,
        closedSession,
        seed.registrations,
        '2026-12-11'
      );
      return {
        passed: !elig.eligible && !closedCheck.eligible,
        actual: `After deadline blocked=${!elig.eligible}; Closed session blocked=${!closedCheck.eligible}`,
      };
    }
  );

  // Appendix B: TC-04
  runCase(
    'TC-04',
    'Appendix B System',
    'No paper selected',
    'Validation message; no payment initiated',
    'FR-04, FR-05',
    () => {
      const val = EligibilityService.validatePaperSet([], eligibleOfferings, seed.policy);
      let feeThrew = false;
      try {
        calculateTotalFee([]);
      } catch {
        feeThrew = true;
      }
      return {
        passed: !val.valid && feeThrew,
        actual: `Valid=${val.valid}, Error="${val.errors[0]}", FeeGuardThrew=${feeThrew}`,
      };
    }
  );

  // Appendix B: TC-05
  runCase(
    'TC-05',
    'Appendix B System',
    'Payment gateway returns failure',
    'Registration not confirmed',
    'FR-06 (TC-PAY-02)',
    () => {
      const draftReg: Registration = {
        registration_id: 9005,
        student_id: activeStudent.student_id,
        exam_id: openSession.exam_id,
        status: 'Draft',
        total_fee: 1500,
        admit_card_status: 'Not Issued',
        created_at: '2026-12-11T10:00:00Z',
      };
      const res = PaymentGatewayService.verifyCallback(
        [],
        draftReg,
        { gateway_ref: 'PG-TEST-TC05', outcome: 'Failed', method_label: 'Card Sandbox' },
        '2026-12-11T10:01:00Z'
      );
      return {
        passed: res.registrationStatus !== 'Confirmed' && res.payment.status === 'Failed',
        actual: `PaymentStatus=${res.payment.status}, RegStatus=${res.registrationStatus}`,
      };
    }
  );

  // Appendix B: TC-06
  runCase(
    'TC-06',
    'Appendix B System',
    'Payment gateway returns pending',
    'Status remains pending until verified',
    'FR-06 (TC-PAY-03)',
    () => {
      const draftReg: Registration = {
        registration_id: 9006,
        student_id: activeStudent.student_id,
        exam_id: openSession.exam_id,
        status: 'Draft',
        total_fee: 1500,
        admit_card_status: 'Not Issued',
        created_at: '2026-12-11T10:00:00Z',
      };
      const res = PaymentGatewayService.verifyCallback(
        [],
        draftReg,
        { gateway_ref: 'PG-TEST-TC06', outcome: 'Pending', method_label: 'UPI Sandbox' },
        '2026-12-11T10:01:00Z'
      );
      return {
        passed: res.registrationStatus === 'Pending Payment' && res.payment.status === 'Pending',
        actual: `PaymentStatus=${res.payment.status}, RegStatus=${res.registrationStatus}`,
      };
    }
  );

  // Appendix B: TC-07
  runCase(
    'TC-07',
    'Appendix B System',
    'Same student submits duplicate registration',
    'Duplicate prevented',
    'FR-03, UNIQUE(student_id, exam_id)',
    () => {
      const alreadyRegisteredStudent = seed.students.find((s) => s.student_id === 102)!;
      const elig = EligibilityService.checkStudent(
        alreadyRegisteredStudent,
        openSession,
        seed.registrations,
        '2026-12-11'
      );
      return {
        passed: !elig.eligible && Boolean(elig.blockingReason?.includes('Duplicate')),
        actual: `Eligible=${elig.eligible}; Reason="${elig.blockingReason}"`,
      };
    }
  );

  // Appendix B: TC-08
  runCase(
    'TC-08',
    'Appendix B System',
    'Valid payment callback received twice',
    'Idempotent handling; no duplicate payment/registration',
    'FR-06, UNIQUE(gateway_ref)',
    () => {
      const reg: Registration = {
        registration_id: 9008,
        student_id: activeStudent.student_id,
        exam_id: openSession.exam_id,
        status: 'Draft',
        total_fee: 1500,
        admit_card_status: 'Not Issued',
        created_at: '2026-12-11T10:00:00Z',
      };
      const first = PaymentGatewayService.verifyCallback(
        [],
        reg,
        { gateway_ref: 'PG-TEST-IDEMP-08', outcome: 'Success', method_label: 'UPI Sandbox' },
        '2026-12-11T10:01:00Z'
      );
      const second = PaymentGatewayService.verifyCallback(
        [first.payment],
        { ...reg, status: first.registrationStatus },
        { gateway_ref: 'PG-TEST-IDEMP-08', outcome: 'Success', method_label: 'UPI Sandbox' },
        '2026-12-11T10:01:05Z'
      );
      return {
        passed:
          second.idempotentDuplicate &&
          second.payment.payment_id === first.payment.payment_id &&
          second.registrationStatus === 'Confirmed',
        actual: `IdempotentDuplicate=${second.idempotentDuplicate}, PaymentID unchanged (#${second.payment.payment_id})`,
      };
    }
  );

  // Appendix C Unit Tests
  runCase(
    'UT-01',
    'Appendix C Unit',
    'test_deadline_day_is_open: is_registration_open(10, 10)',
    'Returns True on exact deadline day',
    'Appendix C / Black-Box Boundary',
    () => {
      const res = isRegistrationOpen(10, 10);
      return { passed: res === true, actual: `isRegistrationOpen(10, 10) => ${res}` };
    }
  );

  runCase(
    'UT-02',
    'Appendix C Unit',
    'test_after_deadline_is_closed: is_registration_open(11, 10)',
    'Returns False one unit after deadline',
    'Appendix C / Black-Box Boundary',
    () => {
      const res = isRegistrationOpen(11, 10);
      return { passed: res === false, actual: `isRegistrationOpen(11, 10) => ${res}` };
    }
  );

  runCase(
    'UT-03',
    'Appendix C Unit',
    'test_total_fee: calculate_total_fee([500, 500, 750])',
    'Returns 1750',
    'Appendix C / FR-05',
    () => {
      const total = calculateTotalFee([500, 500, 750]);
      return { passed: total === 1750, actual: `calculateTotalFee([500, 500, 750]) => ${total}` };
    }
  );

  runCase(
    'UT-04',
    'Appendix C Unit',
    'test_empty_selection_rejected & negative fee guard',
    'Raises Error for [] and [-100]',
    'Appendix C / White-Box Branch',
    () => {
      let emptyCaught = false;
      let negCaught = false;
      try {
        calculateTotalFee([]);
      } catch {
        emptyCaught = true;
      }
      try {
        calculateTotalFee([500, -100]);
      } catch {
        negCaught = true;
      }
      return {
        passed: emptyCaught && negCaught,
        actual: `EmptyRaised=${emptyCaught}, NegativeRaised=${negCaught}`,
      };
    }
  );

  // Black-Box Boundary: Max paper count exceeded
  runCase(
    'BB-01',
    'Black-Box Boundary',
    'Boundary-value analysis: selecting 7 papers when max allowed is 6',
    'Validation rejects paper count > max_papers_per_session',
    'FR-04 / Exp 15 BVA',
    () => {
      const fakeExtra = [
        ...eligibleOfferings,
        {
          offering_id: 1999,
          exam_id: 1,
          paper_id: 99,
          fee: 500,
          cohort_rule: 'B.Tech CSE · Sem 7',
          paper: {
            paper_id: 99,
            paper_code: 'PEC-CS799',
            title: 'Extra Elective',
            credits: 3,
            programme: 'B.Tech CSE',
            semester: 7,
          },
        },
      ];
      const val = EligibilityService.validatePaperSet(
        fakeExtra.map((o) => o.offering_id),
        fakeExtra,
        seed.policy
      );
      return {
        passed: !val.valid && val.errors.some((e) => e.includes('Maximum 6')),
        actual: `Valid=${val.valid}, Message="${val.errors[0]}"`,
      };
    }
  );

  // White-Box Branch: Approved fee waiver confirmation without payment
  runCase(
    'WB-01',
    'White-Box Branch',
    'Approved fee-waiver workflow branch computes ₹0 payable fee',
    'FeeBreakdown.payableAmount === 0 and isWaived === true',
    'FR-06 / White-Box Decision Coverage',
    () => {
      const waivedStudent = seed.students.find((s) => s.student_id === 102)!;
      const breakdown = FeeService.calculateBreakdown(
        eligibleOfferings.slice(0, 3),
        openSession,
        waivedStudent
      );
      return {
        passed: breakdown.isWaived && breakdown.payableAmount === 0 && breakdown.waiverDiscount === 1500,
        actual: `Subtotal=₹${breakdown.paperSubtotal}, Discount=₹${breakdown.waiverDiscount}, Payable=₹${breakdown.payableAmount}`,
      };
    }
  );

  return results;
}
