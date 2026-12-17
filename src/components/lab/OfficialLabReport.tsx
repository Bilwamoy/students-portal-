import React, { useMemo, useRef } from 'react';
import { Download, Printer } from 'lucide-react';
import { useOers } from '../../context/OersContext';
import {
  APPENDIX_A_SQL,
  APPENDIX_C_PYTHON,
  APPENDIX_D_CHECKLIST,
  CORE_MODULES,
  COURSE_OUTCOMES,
  EXPERIMENTS,
} from '../../data/labManualContent';
import { LabDiagram } from './LabDiagrams';
import { ArchitectureDiagram, RoutingDiagram } from './ArchitectureRoutingDiagrams';
import { ProjectScreenshots } from './ProjectScreenshots';
import { runAutomatedTestSuite } from '../../services/oersDomain';

const STUDENT_DETAILS = {
  name: 'Bilwamoy Chakraborty',
  universityRollNo: '23010307040',
  studentCode: 'BWU/BTS/23/046',
  course: 'Software Tools and Techniques Lab',
  courseCode: 'PCC-CSG791',
  programme: 'B.Tech CSE',
  semester: 'Semester VII',
  practicalHours: '2',
  credits: '1',
  academicScheme: '2023',
};

const VIVA_QA = [
  {
    q: '1. Why must OERS prevent registration confirmation when a payment is merely initiated?',
    a: 'Initiating a payment only creates a gateway request; funds are not settled until the gateway returns a verified callback. Confirming early would create false confirmed registrations and revenue mismatch. OERS enforces FR-06 by transitioning Registration to Confirmed strictly inside PaymentGatewayService.verifyCallback() on a verified Success outcome (or approved institutional fee waiver).',
  },
  {
    q: '2. How does OERS enforce idempotency if the payment gateway delivers a Success callback twice (TC-08)?',
    a: 'Every payment record stores a UNIQUE(gateway_ref) constraint. When verifyCallback() receives a duplicate Success callback for an already-verified gateway_ref, it returns the existing Payment record without inserting a duplicate row or altering the confirmed Registration, logging PAYMENT_CALLBACK_IDEMPOTENT in the AuditLog.',
  },
  {
    q: '3. How is cyclomatic complexity calculated for EligibilityService.checkStudent()?',
    a: 'Using McCabe’s formula V(G) = E − N + 2 = P + 1. The eligibility validator evaluates 4 independent predicate decisions (Active status, Zero dues, Open window & deadline, Non-duplicate registration), giving P = 4 predicates and V(G) = 5 linearly independent basis paths to cover in white-box testing.',
  },
  {
    q: '4. Why is ExamPaper separated from Paper and ExamSession in the ER schema?',
    a: 'Separating ExamPaper(offering_id, exam_id FK, paper_id FK, fee, cohort_rule) normalizes the many-to-many relationship between sessions and catalogue papers into 3NF, enabling per-session fee configuration and preventing duplicate offerings via UNIQUE(exam_id, paper_id).',
  },
  {
    q: '5. How does the system satisfy NFR-01 (Security) and NFR-05 (Auditability)?',
    a: 'Role-Based Access Control isolates Student, ExamCellStaff, and Administrator routes; no card numbers, CVV, or UPI PINs are ever collected or stored; and every login, password reset, session update, exception approval, and payment callback is appended to an immutable timestamped AuditLog.',
  },
];

export function OfficialLabReport() {
  const { db, notify } = useOers();
  const reportRef = useRef<HTMLDivElement | null>(null);
  const pdfUrl = `${import.meta.env.BASE_URL}assets/aistudio/PCC-CSG791_ONLINE_EXAM_REGISTRATION_SYSTEM_ae0aca99.pdf`;

  const liveTestResults = useMemo(() => runAutomatedTestSuite(), []);
  const appendixBResults = liveTestResults.filter((t) => t.category === 'Appendix B System');
  const otherResults = liveTestResults.filter((t) => t.category !== 'Appendix B System');

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    try {
      const response = await fetch(pdfUrl);
      if (!response.ok) throw new Error(`PDF request failed: ${response.status}`);

      const blob = await response.blob();
      const file = new File(
        [blob],
        `PCC-CSG791_ONLINE_EXAM_REGISTRATION_SYSTEM_${STUDENT_DETAILS.universityRollNo}.pdf`,
        { type: 'application/pdf' }
      );

      if (
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: 'PCC-CSG791 OERS Lab Report',
          text: 'Official Brainware University lab report',
          files: [file],
        });
        notify('Report ready', 'The PDF is ready to save or share.', 'success');
        return;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify('PDF downloaded', 'The official lab report PDF has been downloaded.', 'success');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;

      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
      notify(
        'PDF opened',
        'If download is blocked, use the browser menu to save the PDF.',
        'success'
      );
    }
  };

  const handleDownloadHtml = () => {
    if (!reportRef.current) return;
    const htmlContent = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>PCC-CSG791 Lab Report — ${STUDENT_DETAILS.name} (${STUDENT_DETAILS.universityRollNo})</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @page { size: A4; margin: 15mm; }
    body { font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #ffffff; }
    .report-page-break { page-break-before: always; break-before: page; }
    .no-print { display: none !important; }
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  </style>
</head>
<body class="p-8 max-w-4xl mx-auto">
  ${reportRef.current.innerHTML}
</body>
</html>`;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PCC-CSG791_OERS_Lab_Report_${STUDENT_DETAILS.universityRollNo}.html`;
    link.click();
    URL.revokeObjectURL(url);
    notify(
      'Standalone Report Downloaded',
      'Open the downloaded HTML file in your browser and press Ctrl/Cmd+P to save as PDF anytime.',
      'success'
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Export Action Bar (Hidden in Print) */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-lg font-bold text-[#0F294A]">
            Official Brainware University Lab Report — Ready for Submission
          </h1>
          <p className="text-xs text-slate-600 mt-0.5 font-mono">
            {STUDENT_DETAILS.name} · University Roll No: {STUDENT_DETAILS.universityRollNo} · Student Code:{' '}
            {STUDENT_DETAILS.studentCode}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF
          </button>
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="px-3.5 py-2 text-xs font-semibold text-[#1B3B6F] bg-white border border-[#1B3B6F]/40 hover:bg-[#1B3B6F]/5 rounded-md inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Download Report (.HTML)
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / Save as PDF
          </button>
        </div>
      </div>

      {/* PRINTABLE REPORT DOCUMENT */}
      <div
        ref={reportRef}
        className="bg-white border border-slate-300 rounded-lg p-8 lg:p-12 space-y-12 print-only-container text-slate-900"
      >
        {/* ============================================================ */}
        {/* PAGE 1: COVER PAGE (EXACT BRAINWARE UNIVERSITY FORMAT)       */}
        {/* ============================================================ */}
        <section className="min-h-[820px] flex flex-col justify-between text-center py-8 border-b border-slate-200 pb-12">
          <div className="space-y-3">
            <h1 className="text-3xl font-bold tracking-wide text-[#1B4F72] uppercase">
              BRAINWARE UNIVERSITY
            </h1>
            <p className="text-base font-bold tracking-wide text-slate-900 uppercase">
              DEPARTMENT OF COMPUTER SCIENCE &amp; ENGINEERING
            </p>
          </div>

          <div className="space-y-4 my-10">
            <h2 className="text-2xl font-bold text-slate-900 uppercase">
              SOFTWARE TOOLS AND TECHNIQUES LAB
            </h2>
            <p className="text-base font-medium text-slate-700">
              {STUDENT_DETAILS.courseCode} | {STUDENT_DETAILS.programme} | {STUDENT_DETAILS.semester}
            </p>
          </div>

          <div className="space-y-3 my-8">
            <p className="text-lg font-bold tracking-wide text-[#1F618D] uppercase">
              PROJECT-BASED LABORATORY REPORT
            </p>
            <h3 className="text-3xl font-bold tracking-tight text-[#1B4F72] uppercase">
              ONLINE EXAM REGISTRATION SYSTEM
            </h3>
          </div>

          {/* Student Submission Block (Per Appendix D + User Details) */}
          <div className="max-w-lg w-full mx-auto text-left border border-slate-300 rounded-md overflow-hidden my-8">
            <div className="bg-[#1B4F72] text-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-center">
              Submitted By
            </div>
            <table className="w-full text-sm border-collapse">
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-2.5 px-4 font-semibold bg-slate-50 w-44 text-slate-700">
                    Student Name
                  </td>
                  <td className="py-2.5 px-4 font-bold text-[#0F294A]">
                    {STUDENT_DETAILS.name}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold bg-slate-50 text-slate-700">
                    University Roll No.
                  </td>
                  <td className="py-2.5 px-4 font-mono font-semibold text-slate-900 tabular-nums">
                    {STUDENT_DETAILS.universityRollNo}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold bg-slate-50 text-slate-700">
                    Student Code
                  </td>
                  <td className="py-2.5 px-4 font-mono font-semibold text-slate-900">
                    {STUDENT_DETAILS.studentCode}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold bg-slate-50 text-slate-700">
                    Programme &amp; Semester
                  </td>
                  <td className="py-2.5 px-4 text-slate-900">
                    {STUDENT_DETAILS.programme} | {STUDENT_DETAILS.semester}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="text-sm text-slate-700 space-y-1 pt-4">
            <p>Course: {STUDENT_DETAILS.course}</p>
            <p>Course Code: {STUDENT_DETAILS.courseCode}</p>
            <p>
              Practical Hours: {STUDENT_DETAILS.practicalHours} | Credits: {STUDENT_DETAILS.credits}
            </p>
            <p>Academic Scheme: {STUDENT_DETAILS.academicScheme}</p>
          </div>
        </section>

        {/* ============================================================ */}
        {/* PAGE 2: COURSE INFORMATION, OUTCOMES, OVERVIEW & SCOPE       */}
        {/* ============================================================ */}
        <section className="report-page-break space-y-6">
          <div className="border-b-2 border-[#1B4F72] pb-2">
            <h2 className="text-2xl font-bold text-[#1B4F72]">Course Information</h2>
          </div>
          <p className="text-sm text-slate-800 leading-relaxed">
            The Online Exam Registration System (OERS) enables eligible students to register for
            examinations, select permitted papers, verify eligibility, pay applicable fees and obtain
            a registration acknowledgement. Examination-cell staff can configure examination sessions,
            deadlines, paper offerings and fee rules, and generate registration reports.
          </p>

          <table className="w-full text-left border-collapse border border-slate-400 text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-400">
                <th className="py-2 px-3 font-bold w-48 border-r border-slate-400">Item</th>
                <th className="py-2 px-3 font-bold">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300">
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-400">Project title</td>
                <td className="py-2 px-3">Online Exam Registration System (OERS)</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-400">Primary users</td>
                <td className="py-2 px-3">
                  Student/Candidate, Examination Cell, Administrator, Payment Service
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-400">Purpose</td>
                <td className="py-2 px-3">
                  Enable eligible students to register for examinations online, select papers,
                  verify eligibility, pay applicable fees, and obtain an acknowledgement/admit-card
                  status.
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-400">
                  Implemented Technology Stack
                </td>
                <td className="py-2 px-3 font-mono text-[11px]">
                  React 19, TypeScript, Vite 8, Tailwind CSS v4, Pure TS Domain Services
                  (EligibilityService, FeeService, PaymentGatewayService), Appendix A Relational
                  LocalStorage Engine, Vector SVG UML &amp; Automated Test Suite.
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-400">
                  Assumed academic context
                </td>
                <td className="py-2 px-3">
                  Brainware University conducting semester examinations (B.Tech CSE, Academic Scheme
                  2023).
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-400">Important note</td>
                <td className="py-2 px-3">
                  Rules such as registration deadlines, fee amounts, maximum paper count,
                  eligibility and late fees are configurable parameters inside the Administration
                  Console and must follow the institution&apos;s approved regulations.
                </td>
              </tr>
            </tbody>
          </table>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-[#1B4F72]">Course Outcomes</h3>
            <ul className="list-disc pl-6 space-y-1 text-xs text-slate-800">
              {COURSE_OUTCOMES.map((co) => (
                <li key={co}>{co}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-[#1B4F72]">Project Overview</h3>
            <p className="text-xs text-slate-800 leading-relaxed">
              The implemented Online Exam Registration System is a full-featured institutional web
              application through which a student logs in using institutional credentials (FR-01),
              views open examination schedules (FR-02), undergoes automated eligibility checks
              (FR-03), chooses cohort-permitted papers (FR-04), reviews dynamically calculated fees
              (FR-05), completes verified sandbox payment with idempotent callback protection
              (FR-06), and prints an official registration acknowledgement with admit-card status.
              Examination-cell staff configure sessions, paper catalogues, fee rules, verify
              exception/waiver cases, control admit cards, and export CSV reports; administrators
              manage user accounts, configurable rules, and the immutable audit trail (NFR-05).
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-[#1B4F72]">Assumptions and Scope</h3>
            <ul className="list-disc pl-6 space-y-1 text-xs text-slate-800">
              <li>Students and staff have unique institutional login credentials.</li>
              <li>Student academic data is synchronised from the student information system.</li>
              <li>Only papers offered for the student&apos;s programme, semester and curriculum are selectable.</li>
              <li>The system prevents duplicate registrations for the same examination session via UNIQUE(student_id, exam_id).</li>
              <li>Payment confirmation is accepted only after a verified gateway response; the application does not store card or UPI credentials.</li>
              <li>Admit-card generation is represented as a status/output controlled by the Examination Cell.</li>
              <li>Out of scope: online question delivery, invigilation, answer evaluation and result publication.</li>
            </ul>
          </div>
        </section>

        {/* ============================================================ */}
        {/* PAGE 3: CORE MODULES & INDEX OF EXPERIMENTS                  */}
        {/* ============================================================ */}
        <section className="report-page-break space-y-6">
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-[#1B4F72]">Core Modules</h2>
            <table className="w-full text-left border-collapse border border-slate-400 text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-400">
                  <th className="py-2 px-3 font-bold w-56 border-r border-slate-400">Module</th>
                  <th className="py-2 px-3 font-bold">Main responsibilities (Implemented in OERS)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {CORE_MODULES.map((m) => (
                  <tr key={m.module}>
                    <td className="py-2 px-3 font-semibold border-r border-slate-400">
                      {m.module}
                    </td>
                    <td className="py-2 px-3">{m.responsibilities}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 pt-2">
            <h2 className="text-xl font-bold text-[#1B4F72]">Index of Experiments</h2>
            <table className="w-full text-left border-collapse border border-slate-400 text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-400">
                  <th className="py-2 px-3 font-bold w-28 border-r border-slate-400">Experiment</th>
                  <th className="py-2 px-3 font-bold">Title</th>
                  <th className="py-2 px-3 font-bold w-28 text-center border-l border-slate-400">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {EXPERIMENTS.map((exp) => (
                  <tr key={exp.id}>
                    <td className="py-1.5 px-3 font-mono font-semibold border-r border-slate-400">
                      {exp.id}
                    </td>
                    <td className="py-1.5 px-3">{exp.fullTitle.replace(/^Experiment \d+:\s*/, '')}</td>
                    <td className="py-1.5 px-3 text-center font-semibold text-emerald-700 border-l border-slate-400">
                      Completed
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ============================================================ */}
        {/* FULL SYSTEM ARCHITECTURE & ROUTING DIAGRAMS SECTION          */}
        {/* ============================================================ */}
        <section className="report-page-break space-y-6">
          <div className="border-b-2 border-[#1B4F72] pb-2">
            <h2 className="text-2xl font-bold text-[#1B4F72]">
              System Architecture &amp; Application Routing Design
            </h2>
          </div>
          <p className="text-xs text-slate-800 leading-relaxed">
            The Online Exam Registration System follows a clean four-tier modular frontend
            architecture: external actors interact with role-isolated presentation portals
            (AuthScreen, StudentPortal, ExamCellPortal, AdminPortal, and PCC-CSG791 Lab Hub), which
            delegate all validation, fee calculation, and idempotent payment verification to a pure
            TypeScript Domain Service Layer backed by a normalized Appendix A relational store.
          </p>

          <ArchitectureDiagram />

          <RoutingDiagram />

          <div className="space-y-2 break-inside-avoid">
            <h3 className="text-sm font-bold text-[#1B4F72]">
              Implemented Project Module &amp; Route Mapping
            </h3>
            <table className="w-full text-left border-collapse border border-slate-400 text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-400">
                  <th className="py-2 px-3 font-bold border-r border-slate-400">Layer / Component</th>
                  <th className="py-2 px-3 font-bold border-r border-slate-400">Access Guard / Route</th>
                  <th className="py-2 px-3 font-bold">Core Responsibilities</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                <tr>
                  <td className="py-1.5 px-3 font-mono font-semibold border-r border-slate-400">AuthScreen</td>
                  <td className="py-1.5 px-3 font-mono border-r border-slate-400">Public (auth === null)</td>
                  <td className="py-1.5 px-3">Institutional Roll/Employee login (FR-01), password reset, one-click viva role switching.</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-3 font-mono font-semibold border-r border-slate-400">StudentPortal</td>
                  <td className="py-1.5 px-3 font-mono border-r border-slate-400">RBAC: Student</td>
                  <td className="py-1.5 px-3">Open schedule, EligibilityService gate, cohort paper pick, FeeService, sandbox gateway modal, printable receipt slip.</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-3 font-mono font-semibold border-r border-slate-400">ExamCellPortal</td>
                  <td className="py-1.5 px-3 font-mono border-r border-slate-400">RBAC: ExamCellStaff</td>
                  <td className="py-1.5 px-3">Session/paper/fee setup, late fee control, exception/waiver review, admit-card issuance, programme/paper/payment CSV exports.</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-3 font-mono font-semibold border-r border-slate-400">AdminPortal</td>
                  <td className="py-1.5 px-3 font-mono border-r border-slate-400">RBAC: Administrator</td>
                  <td className="py-1.5 px-3">Student/staff CRUD, live status/dues toggles, policy configuration (min/max papers, simulated date), NFR-05 Audit Trail.</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-3 font-mono font-semibold border-r border-slate-400">oersDomain.ts</td>
                  <td className="py-1.5 px-3 font-mono border-r border-slate-400">Shared Pure TS Layer</td>
                  <td className="py-1.5 px-3">EligibilityService, FeeService, PaymentGatewayService (idempotent TC-08 guard), and runAutomatedTestSuite() for TC-01..TC-08.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ============================================================ */}
        {/* PROJECT IMPLEMENTATION SCREENSHOTS                           */}
        {/* ============================================================ */}
        <section className="report-page-break space-y-6">
          <div className="border-b-2 border-[#1B4F72] pb-2">
            <h2 className="text-2xl font-bold text-[#1B4F72]">
              Project Implementation Screenshots
            </h2>
          </div>
          <p className="text-xs text-slate-800 leading-relaxed">
            The figures below capture the live working interfaces of the implemented Brainware
            University Online Exam Registration System across Student, Examination Cell,
            Administrator, and Automated Testing workflows.
          </p>
          <ProjectScreenshots />
        </section>

        {/* ============================================================ */}
        {/* EXPERIMENTS 1 TO 15 (EXACT BRAINWARE UNIVERSITY FORMAT)      */}
        {/* ============================================================ */}
        {EXPERIMENTS.map((exp) => (
          <section key={exp.id} className="report-page-break space-y-4">
            <div className="border-b-2 border-[#1B4F72] pb-2 flex items-baseline justify-between gap-4">
              <h2 className="text-2xl font-bold text-[#1B4F72]">{exp.fullTitle}</h2>
              <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap">
                {STUDENT_DETAILS.studentCode} · Roll {STUDENT_DETAILS.universityRollNo}
              </span>
            </div>

            <p className="text-xs text-slate-900">
              <strong className="font-bold">Aim:</strong> {exp.aim}
            </p>
            <p className="text-xs text-slate-700">
              <strong className="font-bold text-slate-900">Tools Required:</strong> {exp.tools}
            </p>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#1B4F72]">Theory</h3>
              <p className="text-xs text-slate-800 leading-relaxed">{exp.theory}</p>
            </div>

            <LabDiagram figureNumber={exp.id} title={exp.figureTitle} />

            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-[#1B4F72]">Procedure</h3>
              <ol className="space-y-1 text-xs text-slate-800">
                {exp.procedure.map((p) => (
                  <li key={p.step} className="flex items-start gap-2">
                    <span className="font-mono font-semibold text-slate-700 w-6 shrink-0">
                      {p.step}.
                    </span>
                    <span>{p.text}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Experiment-Specific Real Project Deliverable Snapshots */}
            {exp.id === 2 && (
              <div className="bg-slate-50 border border-slate-300 rounded p-3 text-xs space-y-1 break-inside-avoid">
                <div className="font-bold text-[#0F294A]">
                  Project COCOMO Calculation Sheet (Basic Organic Model, KLOC = 5.0)
                </div>
                <div className="font-mono text-[11px] text-slate-800">
                  Effort (E) = 2.4 × (5)^1.05 = 12.8 person-months | Schedule (T) = 2.5 × (12.8)^0.38 = 6.6 months | Average Staff = E / T = 1.9 persons
                </div>
              </div>
            )}

            {exp.id === 5 && (
              <div className="bg-slate-50 border border-slate-300 rounded p-3 text-xs space-y-1 break-inside-avoid">
                <div className="font-bold text-[#0F294A]">
                  Live Implemented Relational Table Counts (Appendix A Verified)
                </div>
                <div className="font-mono text-[11px] text-slate-800">
                  Student ({db.students.length}) · StaffUser ({db.staffUsers.length}) · ExamSession ({db.examSessions.length}) · Paper ({db.papers.length}) · ExamPaper ({db.examPapers.length}) · Registration ({db.registrations.length}) · RegistrationDetail ({db.registrationDetails.length}) · Payment ({db.payments.length})
                </div>
              </div>
            )}

            {exp.id === 13 && (
              <table className="w-full text-left border-collapse border border-slate-400 text-[11px] break-inside-avoid">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-400">
                    <th className="py-1.5 px-2 font-bold border-r border-slate-400">Risk</th>
                    <th className="py-1.5 px-2 font-bold border-r border-slate-400 text-center">P×I</th>
                    <th className="py-1.5 px-2 font-bold border-r border-slate-400">Mitigation &amp; Monitoring</th>
                    <th className="py-1.5 px-2 font-bold">Contingency Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
                  <tr>
                    <td className="py-1.5 px-2 font-semibold border-r border-slate-400">Payment gateway downtime</td>
                    <td className="py-1.5 px-2 font-mono text-center border-r border-slate-400">15/25</td>
                    <td className="py-1.5 px-2 border-r border-slate-400">Retry &amp; reconciliation; monitor failure rate</td>
                    <td className="py-1.5 px-2">Show Pending state &amp; status enquiry</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2 font-semibold border-r border-slate-400">Deadline overload</td>
                    <td className="py-1.5 px-2 font-mono text-center border-r border-slate-400">16/25</td>
                    <td className="py-1.5 px-2 border-r border-slate-400">Capacity planning; monitor p95 response ≤ 3s</td>
                    <td className="py-1.5 px-2">Queue requests or policy-authorised extension</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2 font-semibold border-r border-slate-400">Incorrect eligibility data</td>
                    <td className="py-1.5 px-2 font-mono text-center border-r border-slate-400">12/25</td>
                    <td className="py-1.5 px-2 border-r border-slate-400">SIS reconciliation; monitor exception count</td>
                    <td className="py-1.5 px-2">Route student to Examination Cell override queue</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2 font-semibold border-r border-slate-400">Data breach</td>
                    <td className="py-1.5 px-2 font-mono text-center border-r border-slate-400">10/25</td>
                    <td className="py-1.5 px-2 border-r border-slate-400">RBAC, audit logs, zero card credential storage</td>
                    <td className="py-1.5 px-2">Incident response and credential rotation</td>
                  </tr>
                </tbody>
              </table>
            )}

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#1B4F72]">Work Product / Deliverables</h3>
              <p className="text-xs text-slate-800">{exp.deliverables}</p>
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#1B4F72]">Sample Output / Expected Observation</h3>
              <ul className="list-disc pl-6 space-y-0.5 text-xs text-slate-800">
                {exp.observations.map((obs) => (
                  <li key={obs}>{obs}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#1B4F72]">Result</h3>
              <p className="text-xs text-slate-800">{exp.result}</p>
            </div>
          </section>
        ))}

        {/* ============================================================ */}
        {/* APPENDIX A: SAMPLE SQL SCHEMA                                */}
        {/* ============================================================ */}
        <section className="report-page-break space-y-5">
          <div className="border-b-2 border-[#1B4F72] pb-2">
            <h2 className="text-2xl font-bold text-[#1B4F72]">Appendix A: Sample SQL Schema</h2>
          </div>
          <p className="text-xs text-slate-800">
            The relational schema below is implemented directly inside the OERS TypeScript store
            with enforced primary keys, foreign-key references, and uniqueness constraints.
          </p>
          <pre className="p-4 bg-slate-50 border border-slate-300 rounded text-[11px] font-mono text-slate-900 overflow-x-auto leading-relaxed">
            {APPENDIX_A_SQL}
          </pre>
        </section>

        {/* ============================================================ */}
        {/* APPENDIX B: COMPLETED TEST CASE EXECUTION TABLE              */}
        {/* ============================================================ */}
        <section className="report-page-break space-y-5">
          <div className="border-b-2 border-[#1B4F72] pb-2">
            <h2 className="text-2xl font-bold text-[#1B4F72]">
              Appendix B: Executed Test Case Report (TC-01 to TC-08)
            </h2>
          </div>
          <p className="text-xs text-slate-800">
            Actual results below were executed automatically against the live OERS domain services
            (EligibilityService, FeeService, and PaymentGatewayService).
          </p>

          <table className="w-full text-left border-collapse border border-slate-400 text-[11px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-400">
                <th className="py-2 px-2.5 font-bold border-r border-slate-400 w-16">Test ID</th>
                <th className="py-2 px-2.5 font-bold border-r border-slate-400">Scenario / Input</th>
                <th className="py-2 px-2.5 font-bold border-r border-slate-400">Expected Result</th>
                <th className="py-2 px-2.5 font-bold border-r border-slate-400">Actual Result (Observed)</th>
                <th className="py-2 px-2.5 font-bold text-center w-16">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300">
              {appendixBResults.map((tc) => (
                <tr key={tc.id}>
                  <td className="py-2 px-2.5 font-mono font-bold border-r border-slate-400">
                    {tc.id}
                  </td>
                  <td className="py-2 px-2.5 border-r border-slate-400">{tc.scenario}</td>
                  <td className="py-2 px-2.5 border-r border-slate-400">{tc.expected}</td>
                  <td className="py-2 px-2.5 font-mono text-[10px] border-r border-slate-400">
                    {tc.actual}
                  </td>
                  <td className="py-2 px-2.5 text-center font-bold text-emerald-700">
                    {tc.passed ? 'Pass' : 'Fail'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="space-y-2 pt-2">
            <h3 className="text-sm font-bold text-[#1B4F72]">
              Additional Unit, White-Box &amp; Black-Box Boundary Verification Results
            </h3>
            <table className="w-full text-left border-collapse border border-slate-400 text-[11px]">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-400">
                  <th className="py-1.5 px-2.5 font-bold border-r border-slate-400 w-16">ID</th>
                  <th className="py-1.5 px-2.5 font-bold border-r border-slate-400">Category &amp; Scenario</th>
                  <th className="py-1.5 px-2.5 font-bold border-r border-slate-400">Actual Output</th>
                  <th className="py-1.5 px-2.5 font-bold text-center w-16">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {otherResults.map((tc) => (
                  <tr key={tc.id}>
                    <td className="py-1.5 px-2.5 font-mono font-bold border-r border-slate-400">{tc.id}</td>
                    <td className="py-1.5 px-2.5 border-r border-slate-400">
                      <span className="font-semibold">{tc.category}:</span> {tc.scenario}
                    </td>
                    <td className="py-1.5 px-2.5 font-mono text-[10px] border-r border-slate-400">{tc.actual}</td>
                    <td className="py-1.5 px-2.5 text-center font-bold text-emerald-700">
                      {tc.passed ? 'Pass' : 'Fail'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ============================================================ */}
        {/* APPENDIX C & APPENDIX D + VIVA QUESTIONS                     */}
        {/* ============================================================ */}
        <section className="report-page-break space-y-6">
          <div className="border-b-2 border-[#1B4F72] pb-2">
            <h2 className="text-2xl font-bold text-[#1B4F72]">Appendix C: Sample Python Unit Tests</h2>
          </div>
          <pre className="p-4 bg-slate-50 border border-slate-300 rounded text-[11px] font-mono text-slate-900 overflow-x-auto leading-relaxed">
            {APPENDIX_C_PYTHON}
          </pre>

          <div className="space-y-3 pt-2">
            <h2 className="text-xl font-bold text-[#1B4F72]">
              Appendix D: Completed Report Submission Checklist
            </h2>
            <ul className="space-y-1.5 text-xs text-slate-800">
              {APPENDIX_D_CHECKLIST.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="font-mono font-bold text-emerald-700">[✓]</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 pt-2">
            <h2 className="text-xl font-bold text-[#1B4F72]">Viva Voce Questions &amp; Answers</h2>
            <div className="space-y-3 text-xs text-slate-800">
              {VIVA_QA.map((item) => (
                <div key={item.q} className="space-y-1 break-inside-avoid">
                  <p className="font-bold text-[#0F294A]">{item.q}</p>
                  <p className="text-slate-700 leading-relaxed pl-3">{item.a}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-300 flex items-center justify-between text-xs text-slate-600">
            <div>
              Submitted by: <strong>{STUDENT_DETAILS.name}</strong> ({STUDENT_DETAILS.studentCode} ·
              Roll {STUDENT_DETAILS.universityRollNo})
            </div>
            <div>Signature of Faculty Examiner: ______________________</div>
          </div>
        </section>
      </div>
    </div>
  );
}
