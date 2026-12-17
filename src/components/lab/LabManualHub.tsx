import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Play,
  Printer,
  XCircle,
} from 'lucide-react';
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
import { runAutomatedTestSuite } from '../../services/oersDomain';
import { TestCaseResult } from '../../types/oers';

interface RiskItem {
  id: string;
  risk: string;
  category: string;
  probability: number;
  impact: number;
  owner: string;
  mitigation: string;
  monitoring: string;
  contingency: string;
}

const INITIAL_RISKS: RiskItem[] = [
  {
    id: 'R-01',
    risk: 'Payment gateway downtime',
    category: 'External Service',
    probability: 3,
    impact: 5,
    owner: 'Payment Integration Lead',
    mitigation: 'Retry queue and server-side status reconciliation',
    monitoring: 'Track gateway failure and timeout rate',
    contingency: 'Show Pending status and allow status enquiry',
  },
  {
    id: 'R-02',
    risk: 'Incorrect eligibility data',
    category: 'Operational',
    probability: 3,
    impact: 4,
    owner: 'Examination Cell Coordinator',
    mitigation: 'Reconcile with institutional SIS before opening window',
    monitoring: 'Monitor exception request count per cohort',
    contingency: 'Route blocked student to authorised examination staff',
  },
  {
    id: 'R-03',
    risk: 'Data breach / unauthorised access',
    category: 'Security',
    probability: 2,
    impact: 5,
    owner: 'System Administrator',
    mitigation: 'Least privilege RBAC, secure transport, audit logs, zero card storage',
    monitoring: 'Audit log review for suspicious role/payment changes',
    contingency: 'Incident response and credential rotation',
  },
  {
    id: 'R-04',
    risk: 'Registration deadline overload',
    category: 'Technical / Performance',
    probability: 4,
    impact: 4,
    owner: 'Platform Engineer',
    mitigation: 'Load testing and capacity planning (NFR-02 <= 3s)',
    monitoring: 'Monitor p95 catalogue response time',
    contingency: 'Queue requests or extend deadline only by authorised policy',
  },
];

interface LabManualHubProps {
  onJumpToLivePortal: (preset: 'active-student' | 'ineligible-student' | 'exam-cell' | 'admin') => void;
}

export function LabManualHub({ onJumpToLivePortal }: LabManualHubProps) {
  const { db, activeLabExp, setActiveLabExp, notify } = useOers();

  // Exp 2: Live Basic Organic COCOMO Estimator
  const [kloc, setKloc] = useState<number>(5);
  const cocomo = useMemo(() => {
    const safeKloc = Math.max(0.5, kloc);
    const effort = 2.4 * Math.pow(safeKloc, 1.05);
    const duration = 2.5 * Math.pow(effort, 0.38);
    const avgStaff = effort / duration;
    return {
      effort: effort.toFixed(1),
      duration: duration.toFixed(1),
      avgStaff: avgStaff.toFixed(1),
    };
  }, [kloc]);

  // Exp 10: Prototype Feedback Recorder
  const [protoFeedback, setProtoFeedback] = useState<Array<{ reviewer: string; note: string }>>([
    { reviewer: 'Student Reviewer (Sem VII)', note: 'Open deadlines and per-paper fees are immediately scannable.' },
    { reviewer: 'Exam Cell Reviewer', note: 'Pending vs Failed gateway states are clearly separated from Confirmed slips.' },
  ]);
  const [newReviewer, setNewReviewer] = useState('');
  const [newFeedbackNote, setNewFeedbackNote] = useState('');

  // Exp 13: Interactive RMMM Risk Register
  const [risks, setRisks] = useState<RiskItem[]>(INITIAL_RISKS);
  const [newRiskName, setNewRiskName] = useState('');
  const [newRiskProb, setNewRiskProb] = useState(3);
  const [newRiskImpact, setNewRiskImpact] = useState(4);

  // Exp 15: Live Automated Test Suite & Cyclomatic Complexity
  const [testResults, setTestResults] = useState<TestCaseResult[]>(() => runAutomatedTestSuite());
  const [edges, setEdges] = useState<number>(11);
  const [nodes, setNodes] = useState<number>(9);
  const [checklistState, setChecklistState] = useState<Record<number, boolean>>(() => {
    const init: Record<number, boolean> = {};
    APPENDIX_D_CHECKLIST.forEach((_, i) => {
      init[i] = true;
    });
    return init;
  });

  const currentExp = EXPERIMENTS.find((e) => e.id === activeLabExp) ?? EXPERIMENTS[0];

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      notify('Copied to Clipboard', `${label} copied.`, 'success');
    });
  };

  const handleRunTests = () => {
    const fresh = runAutomatedTestSuite();
    setTestResults(fresh);
    const passedCount = fresh.filter((t) => t.passed).length;
    notify(
      'Automated Test Suite Completed',
      `${passedCount} of ${fresh.length} tests passed against live OERS services.`,
      passedCount === fresh.length ? 'success' : 'warning'
    );
  };

  const passedTests = testResults.filter((t) => t.passed).length;

  return (
    <div className="space-y-8">
      {/* Lab Manual Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-mono text-slate-500">
            BRAINWARE UNIVERSITY · PCC-CSG791 · B.TECH CSE · SEMESTER VII · ACADEMIC SCHEME 2023
          </p>
          <h1 className="text-2xl font-bold text-[#0F294A] tracking-tight mt-1">
            {currentExp.fullTitle}
          </h1>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            disabled={activeLabExp <= 1}
            onClick={() => setActiveLabExp(Math.max(1, activeLabExp - 1))}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 rounded-md inline-flex items-center gap-1"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Prev
          </button>
          <button
            type="button"
            disabled={activeLabExp >= 15}
            onClick={() => setActiveLabExp(Math.min(15, activeLabExp + 1))}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 rounded-md inline-flex items-center gap-1"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Sheet
          </button>
        </div>
      </div>

      {/* Horizontal Experiment Stepper Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-print">
        {EXPERIMENTS.map((exp) => (
          <button
            key={exp.id}
            type="button"
            onClick={() => setActiveLabExp(exp.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              activeLabExp === exp.id
                ? 'bg-[#0F294A] text-white border-[#0F294A]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#1B3B6F]/50'
            }`}
          >
            Exp {exp.id}: {exp.shortTitle}
          </button>
        ))}
      </div>

      {/* Standard Lab Sheet Core Metadata (Aim, Tools, Theory) */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <div>
              <h2 className="text-sm font-bold text-[#0F294A]">Aim</h2>
              <p className="text-sm text-slate-800 mt-1">{currentExp.aim}</p>
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0F294A]">Theory</h2>
              <p className="text-sm text-slate-700 leading-relaxed mt-1">{currentExp.theory}</p>
            </div>
          </div>
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-md p-4 space-y-3">
            <div>
              <h3 className="text-xs font-bold text-[#0F294A]">Tools Required</h3>
              <p className="text-xs text-slate-600 leading-relaxed mt-1">{currentExp.tools}</p>
            </div>
            <div className="border-t border-slate-200 pt-3">
              <h3 className="text-xs font-bold text-[#0F294A]">Work Product / Deliverables</h3>
              <p className="text-xs text-slate-700 mt-1">{currentExp.deliverables}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Figure SVG Diagram with Export */}
      <LabDiagram figureNumber={currentExp.id} title={currentExp.figureTitle} />

      {/* EXPERIMENT-SPECIFIC INTERACTIVE WORKBENCHES */}

      {/* Exp 1: Course Outcomes & Core Modules */}
      {currentExp.id === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#0F294A]">Course Outcomes (CO1–CO6)</h3>
            <ul className="space-y-2 text-xs text-slate-700">
              {COURSE_OUTCOMES.map((co) => (
                <li key={co} className="leading-relaxed">
                  {co}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#0F294A]">Core OERS Modules (7 Modules)</h3>
            <div className="divide-y divide-slate-100 text-xs">
              {CORE_MODULES.map((m) => (
                <div key={m.module} className="py-2 flex justify-between gap-4">
                  <span className="font-semibold text-[#0F294A] whitespace-nowrap">{m.module}</span>
                  <span className="text-slate-600 text-right">{m.responsibilities}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Exp 2: Live Basic Organic COCOMO Calculator & Gantt Chart */}
      {currentExp.id === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#0F294A]">
                Interactive Basic Organic COCOMO Estimator
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                E = 2.4 × (KLOC)^1.05 · T = 2.5 × E^0.38 · Staff = E / T
              </p>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                <label htmlFor="kloc-slider">Estimated Project Size (KLOC)</label>
                <span className="font-mono text-[#0F294A] tabular-nums">{kloc} KLOC</span>
              </div>
              <input
                id="kloc-slider"
                type="range"
                min={1}
                max={25}
                step={0.5}
                value={kloc}
                onChange={(e) => setKloc(Number(e.target.value))}
                className="w-full accent-[#1B3B6F]"
              />
            </div>
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="bg-slate-50 border border-slate-200 rounded p-3">
                <div className="text-[11px] text-slate-500">Effort (E)</div>
                <div className="text-lg font-bold font-mono text-[#0F294A] tabular-nums mt-0.5">
                  {cocomo.effort}
                </div>
                <div className="text-[11px] text-slate-500">person-months</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-3">
                <div className="text-[11px] text-slate-500">Duration (T)</div>
                <div className="text-lg font-bold font-mono text-[#0F294A] tabular-nums mt-0.5">
                  {cocomo.duration}
                </div>
                <div className="text-[11px] text-slate-500">months</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-3">
                <div className="text-[11px] text-slate-500">Avg Staff</div>
                <div className="text-lg font-bold font-mono text-[#0F294A] tabular-nums mt-0.5">
                  {cocomo.avgStaff}
                </div>
                <div className="text-[11px] text-slate-500">persons</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-base font-semibold text-[#0F294A]">OERS Schedule Gantt Chart (14 Weeks)</h3>
            <div className="space-y-3 text-xs">
              {[
                { name: '1. Initiation & Problem Analysis', start: 0, span: 15, weeks: 'W1–W2' },
                { name: '2. Requirements (SRS) & ER/UML Design', start: 14, span: 24, weeks: 'W3–W5' },
                { name: '3. Core OERS Development (7 Modules)', start: 35, span: 36, weeks: 'W6–W10' },
                { name: '4. Unit, Integration & System Testing', start: 68, span: 20, weeks: 'W11–W12' },
                { name: '5. Deployment, Training & Viva Report', start: 85, span: 15, weeks: 'W13–W14' },
              ].map((bar) => (
                <div key={bar.name} className="space-y-1">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="font-medium">{bar.name}</span>
                    <span className="font-mono text-slate-500">{bar.weeks}</span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded overflow-hidden relative">
                    <div
                      className="h-full bg-[#1B3B6F] rounded"
                      style={{ marginLeft: `${bar.start}%`, width: `${bar.span}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Exp 4: Interactive FR/NFR Live Verification Links */}
      {currentExp.id === 4 && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="text-base font-semibold text-[#0F294A]">
              Live Functional Requirement Verification Matrix
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-3 px-5">ID</th>
                  <th className="py-3 px-4">Requirement</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-5 text-right">Verify Live</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { id: 'FR-01', text: 'Authenticate student/staff using institutional credentials', prio: 'Must Have', target: 'active-student' as const },
                  { id: 'FR-02', text: 'Display examination sessions open for registration', prio: 'Must Have', target: 'active-student' as const },
                  { id: 'FR-03', text: 'Validate semester, programme and academic eligibility', prio: 'Must Have', target: 'ineligible-student' as const },
                  { id: 'FR-04', text: 'Display only papers offered to the student cohort', prio: 'Must Have', target: 'active-student' as const },
                  { id: 'FR-05', text: 'Calculate payable fee using configured ExamPaper rules', prio: 'Must Have', target: 'exam-cell' as const },
                  { id: 'FR-06', text: 'Confirm registration only after verified payment or fee waiver', prio: 'Must Have', target: 'active-student' as const },
                  { id: 'NFR-05', text: 'Log important administrative and payment status changes', prio: 'High', target: 'admin' as const },
                ].map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-5 font-mono font-bold text-[#0F294A]">{r.id}</td>
                    <td className="py-3 px-4 text-slate-800">{r.text}</td>
                    <td className="py-3 px-4 text-slate-600">{r.prio}</td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => onJumpToLivePortal(r.target)}
                        className="text-[#1B3B6F] font-semibold hover:underline inline-flex items-center gap-1"
                      >
                        Test in OERS <ExternalLink className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Exp 5: Appendix A SQL Schema & Live Record Counts */}
      {currentExp.id === 5 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F294A]">Appendix A: Sample SQL Schema</span>
              <button
                type="button"
                onClick={() => copyText(APPENDIX_A_SQL, 'Appendix A SQL Schema')}
                className="px-2.5 py-1 text-xs font-semibold text-[#1B3B6F] border border-[#1B3B6F]/30 rounded inline-flex items-center gap-1 no-print"
              >
                <Copy className="w-3 h-3" /> Copy SQL
              </button>
            </div>
            <pre className="p-4 text-xs font-mono text-slate-800 overflow-x-auto leading-relaxed bg-white">
              {APPENDIX_A_SQL}
            </pre>
          </div>
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F294A]">Live OERS Database Table Counts</h3>
            <p className="text-xs text-slate-500">
              Synchronized live with your running OERS relational store.
            </p>
            <div className="divide-y divide-slate-100 text-xs">
              {[
                ['Student', db.students.length, 'PK student_id · UNIQUE(roll_no)'],
                ['StaffUser', db.staffUsers.length, 'PK staff_id · UNIQUE(employee_id)'],
                ['ExamSession', db.examSessions.length, 'PK exam_id'],
                ['Paper', db.papers.length, 'PK paper_id · UNIQUE(paper_code)'],
                ['ExamPaper', db.examPapers.length, 'PK offering_id · UNIQUE(exam_id, paper_id)'],
                ['Registration', db.registrations.length, 'PK registration_id · UNIQUE(student_id, exam_id)'],
                ['RegistrationDetail', db.registrationDetails.length, 'PK detail_id · UNIQUE(registration_id, offering_id)'],
                ['Payment', db.payments.length, 'PK payment_id · UNIQUE(gateway_ref)'],
              ].map(([table, count, constraint]) => (
                <div key={String(table)} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-mono font-semibold text-[#0F294A]">{table}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{constraint}</div>
                  </div>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{count} rows</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Exp 6: Two Fully Dressed Use Case Specifications */}
      {currentExp.id === 6 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2.5 text-xs">
            <h3 className="text-sm font-bold text-[#0F294A]">
              Use Case 1: Register for Examination
            </h3>
            <p><span className="font-semibold text-slate-900">Primary Actor:</span> Student</p>
            <p><span className="font-semibold text-slate-900">Supporting Actor:</span> Payment Gateway</p>
            <p><span className="font-semibold text-slate-900">Preconditions:</span> Student authenticated; registration window is Open.</p>
            <p><span className="font-semibold text-slate-900">Main Flow:</span> 1. Select session → 2. Validate eligibility → 3. Choose cohort papers → 4. Review calculated fee → 5. Initiate payment → 6. Verify gateway response → 7. Persist Confirmed registration → 8. Display printable acknowledgement.</p>
            <p><span className="font-semibold text-slate-900">Alternate Flows:</span> Ineligible/inactive student (blocked + exception routing); invalid/empty paper selection; payment failure/pending (never confirmed); duplicate registration prevented.</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2.5 text-xs">
            <h3 className="text-sm font-bold text-[#0F294A]">
              Use Case 2: Configure Examination
            </h3>
            <p><span className="font-semibold text-slate-900">Primary Actor:</span> Examination Cell Staff</p>
            <p><span className="font-semibold text-slate-900">Preconditions:</span> Authorised ExamCellStaff login (RBAC verified).</p>
            <p><span className="font-semibold text-slate-900">Main Flow:</span> 1. Create ExamSession → 2. Define start/end dates &amp; deadline → 3. Configure Paper offerings, cohort rules &amp; fees → 4. Publish session status to Open.</p>
            <p><span className="font-semibold text-slate-900">Postcondition:</span> Published session is immediately visible to eligible cohorts; action recorded in AuditLog.</p>
          </div>
        </div>
      )}

      {/* Exp 10: Clickable Prototype Screen Map & Feedback Sheet */}
      {currentExp.id === 10 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#0F294A]">
              Live Clickable OERS Prototype Screens
            </h3>
            <div className="divide-y divide-slate-100 text-xs">
              {[
                { screen: '1. Student Dashboard & Exam Schedule', preset: 'active-student' as const },
                { screen: '2. Eligibility Check & Ineligible Exception Screen', preset: 'ineligible-student' as const },
                { screen: '3. Paper Selection, Fee Summary & Sandbox Gateway', preset: 'active-student' as const },
                { screen: '4. Exam Cell Setup & Reconciliation Reports', preset: 'exam-cell' as const },
                { screen: '5. Administrator User Roles & Audit Trail', preset: 'admin' as const },
              ].map((item) => (
                <div key={item.screen} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="font-medium text-slate-800">{item.screen}</span>
                  <button
                    type="button"
                    onClick={() => onJumpToLivePortal(item.preset)}
                    className="text-[#1B3B6F] font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    Open Live Screen <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-base font-semibold text-[#0F294A]">Prototype Feedback Sheet</h3>
            <div className="space-y-2 text-xs">
              {protoFeedback.map((f, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                  <div className="font-semibold text-[#0F294A]">{f.reviewer}</div>
                  <div className="text-slate-600 mt-0.5">{f.note}</div>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newReviewer.trim() || !newFeedbackNote.trim()) return;
                setProtoFeedback((prev) => [
                  ...prev,
                  { reviewer: newReviewer.trim(), note: newFeedbackNote.trim() },
                ]);
                setNewReviewer('');
                setNewFeedbackNote('');
              }}
              className="flex flex-wrap gap-2 no-print"
            >
              <input
                type="text"
                value={newReviewer}
                onChange={(e) => setNewReviewer(e.target.value)}
                placeholder="Reviewer role"
                className="w-36 px-2.5 py-1.5 text-xs border border-slate-300 rounded"
              />
              <input
                type="text"
                value={newFeedbackNote}
                onChange={(e) => setNewFeedbackNote(e.target.value)}
                placeholder="Record usability observation..."
                className="flex-1 min-w-[160px] px-2.5 py-1.5 text-xs border border-slate-300 rounded"
              />
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-semibold text-white bg-[#1B3B6F] rounded"
              >
                Add
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Exp 11: Requirement-to-Test Traceability Matrix */}
      {currentExp.id === 11 && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="text-base font-semibold text-[#0F294A]">
              Requirement-to-Test Traceability Matrix (RTM)
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-3 px-5">SRS Requirement</th>
                  <th className="py-3 px-4">Design Module / Service</th>
                  <th className="py-3 px-4">Test Cases</th>
                  <th className="py-3 px-5 text-right">Live Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  ['FR-01 Institutional Auth', 'AuthScreen & OersContext', 'Login / Password Reset / RBAC', 'Verified'],
                  ['FR-02 Open Exam Schedule', 'ExamSession / StudentPortal', 'TC-03 Deadline & Session Status', 'Verified'],
                  ['FR-03 Eligibility Validation', 'EligibilityService.checkStudent()', 'TC-02 (Inactive), TC-07 (Duplicate)', 'Verified'],
                  ['FR-04 Cohort Paper Selection', 'EligibilityService.validatePaperSet()', 'TC-04 (Empty), BB-01 (Max Papers)', 'Verified'],
                  ['FR-05 Fee Calculation', 'FeeService.calculateBreakdown()', 'UT-03 (Sum), UT-04 (Negative), WB-01', 'Verified'],
                  ['FR-06 Verified Payment', 'PaymentGatewayService.verifyCallback()', 'TC-01, TC-05, TC-06, TC-08 (Idempotent)', 'Verified'],
                ].map(([req, mod, tcs, st]) => (
                  <tr key={req}>
                    <td className="py-3 px-5 font-semibold text-[#0F294A]">{req}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">{mod}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{tcs}</td>
                    <td className="py-3 px-5 text-right text-emerald-700 font-semibold">{st}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Exp 12: Git SCM Command Script */}
      {currentExp.id === 12 && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-bold text-[#0F294A]">OERS Git Branching &amp; Commit Sequence</span>
            <button
              type="button"
              onClick={() =>
                copyText(
                  `git init\ngit status\ngit add .\ngit commit -m "Add initial OERS requirements and design"\ngit branch feature/registration\ngit checkout feature/registration\ngit push -u origin feature/registration`,
                  'Git SCM Commands'
                )
              }
              className="px-2.5 py-1 text-xs font-semibold text-[#1B3B6F] border border-[#1B3B6F]/30 rounded inline-flex items-center gap-1 no-print"
            >
              <Copy className="w-3 h-3" /> Copy Commands
            </button>
          </div>
          <pre className="p-4 text-xs font-mono text-slate-800 overflow-x-auto leading-relaxed">
{`# Initialize repository and commit baseline (never commit .env or secrets)
git init
git status
git add .
git commit -m "Add initial OERS requirements and design"

# Create feature branch for registration module
git branch feature/registration
git checkout feature/registration
git push -u origin feature/registration`}
          </pre>
        </div>
      )}

      {/* Exp 13: Interactive RMMM Risk Register */}
      {currentExp.id === 13 && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#0F294A]">
                Interactive Risk Register &amp; RMMM Plan (Priority = Probability × Impact)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Adjust probability or impact (1–5) to recalculate risk exposure dynamically.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-3 px-5">Risk</th>
                  <th className="py-3 px-3 text-center">Prob (1–5)</th>
                  <th className="py-3 px-3 text-center">Impact (1–5)</th>
                  <th className="py-3 px-3 text-right">Score</th>
                  <th className="py-3 px-4">Mitigation &amp; Monitoring</th>
                  <th className="py-3 px-5">Contingency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...risks]
                  .sort((a, b) => b.probability * b.impact - a.probability * a.impact)
                  .map((r) => {
                    const score = r.probability * r.impact;
                    return (
                      <tr key={r.id}>
                        <td className="py-3 px-5">
                          <div className="font-semibold text-[#0F294A]">
                            {r.id} · {r.risk}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {r.category} · Owner: {r.owner}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <input
                            type="number"
                            min={1}
                            max={5}
                            value={r.probability}
                            onChange={(e) =>
                              setRisks((prev) =>
                                prev.map((item) =>
                                  item.id === r.id
                                    ? { ...item, probability: Math.min(5, Math.max(1, Number(e.target.value))) }
                                    : item
                                )
                              )
                            }
                            className="w-12 px-1.5 py-1 text-center font-mono border border-slate-300 rounded"
                          />
                        </td>
                        <td className="py-3 px-3 text-center">
                          <input
                            type="number"
                            min={1}
                            max={5}
                            value={r.impact}
                            onChange={(e) =>
                              setRisks((prev) =>
                                prev.map((item) =>
                                  item.id === r.id
                                    ? { ...item, impact: Math.min(5, Math.max(1, Number(e.target.value))) }
                                    : item
                                )
                              )
                            }
                            className="w-12 px-1.5 py-1 text-center font-mono border border-slate-300 rounded"
                          />
                        </td>
                        <td
                          className={`py-3 px-3 text-right font-mono font-bold tabular-nums ${
                            score >= 15
                              ? 'text-red-700'
                              : score >= 10
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                          }`}
                        >
                          {score}/25
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          <div>{r.mitigation}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">Monitor: {r.monitoring}</div>
                        </td>
                        <td className="py-3 px-5 text-slate-700">{r.contingency}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newRiskName.trim()) return;
              setRisks((prev) => [
                ...prev,
                {
                  id: `R-0${prev.length + 1}`,
                  risk: newRiskName.trim(),
                  category: 'Custom Risk',
                  probability: newRiskProb,
                  impact: newRiskImpact,
                  owner: 'Project Lead',
                  mitigation: 'Defined in project review',
                  monitoring: 'Milestone tracking',
                  contingency: 'Escalate to Examination Cell / Admin',
                },
              ]);
              setNewRiskName('');
            }}
            className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center gap-2 no-print"
          >
            <input
              type="text"
              value={newRiskName}
              onChange={(e) => setNewRiskName(e.target.value)}
              placeholder="Add custom project risk..."
              className="flex-1 min-w-[200px] px-3 py-1.5 text-xs bg-white border border-slate-300 rounded"
            />
            <input
              type="number"
              min={1}
              max={5}
              value={newRiskProb}
              onChange={(e) => setNewRiskProb(Number(e.target.value))}
              className="w-16 px-2 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded"
              title="Probability (1-5)"
            />
            <input
              type="number"
              min={1}
              max={5}
              value={newRiskImpact}
              onChange={(e) => setNewRiskImpact(Number(e.target.value))}
              className="w-16 px-2 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded"
              title="Impact (1-5)"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1B3B6F] rounded"
            >
              Add Risk
            </button>
          </form>
        </div>
      )}

      {/* Exp 14: Quick UML Export Hub */}
      {currentExp.id === 14 && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
          <h3 className="text-base font-semibold text-[#0F294A]">
            OERS UML Diagram Consistency Navigator (StarUML Exports)
          </h3>
          <p className="text-xs text-slate-600">
            Jump directly to any core UML diagram to validate multiplicities and export clean SVG figures for your lab report:
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 5, label: 'Figure 5: ER Model' },
              { id: 6, label: 'Figure 6: Use Case Diagram' },
              { id: 7, label: 'Figure 7: Activity Flowchart' },
              { id: 8, label: 'Figure 8: Class & Interface Diagram' },
              { id: 9, label: 'Figure 9: Sequence Diagram' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveLabExp(item.id)}
                className="px-3.5 py-2 text-xs font-semibold text-[#1B3B6F] bg-slate-50 border border-slate-200 hover:border-[#1B3B6F] rounded-md"
              >
                Open {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Exp 15: Live Automated Test Suite Runner (Appendices B, C & D) */}
      {currentExp.id === 15 && (
        <div className="space-y-6">
          {/* Live Test Runner */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#0F294A]">
                  Live Automated Test Suite — Appendix B (TC-01..TC-08) &amp; Appendix C Unit Tests
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                  Executed directly against EligibilityService, FeeService &amp; PaymentGatewayService ·{' '}
                  <span className="text-emerald-700 font-semibold">
                    {passedTests}/{testResults.length} PASSED
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleRunTests}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md inline-flex items-center gap-1.5 no-print"
              >
                <Play className="w-3.5 h-3.5" />
                Re-Run All Tests
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-3 px-5">Test ID</th>
                    <th className="py-3 px-4">Scenario / Input</th>
                    <th className="py-3 px-4">Expected Result</th>
                    <th className="py-3 px-4">Actual Result (Live)</th>
                    <th className="py-3 px-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {testResults.map((tc) => (
                    <tr key={tc.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-5 whitespace-nowrap">
                        <div className="font-mono font-bold text-[#0F294A]">{tc.id}</div>
                        <div className="text-[11px] text-slate-500">{tc.category}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-800">{tc.scenario}</td>
                      <td className="py-3 px-4 text-slate-600">{tc.expected}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-700">
                        {tc.actual}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        {tc.passed ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> PASS
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-700 font-bold">
                            <XCircle className="w-3.5 h-3.5" /> FAIL
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cyclomatic Complexity + Appendix C Python + Appendix D Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F294A]">
                  Appendix C: Sample Python Unit Tests
                </span>
                <button
                  type="button"
                  onClick={() => copyText(APPENDIX_C_PYTHON, 'Appendix C Python Unit Tests')}
                  className="px-2.5 py-1 text-xs font-semibold text-[#1B3B6F] border border-[#1B3B6F]/30 rounded inline-flex items-center gap-1 no-print"
                >
                  <Copy className="w-3 h-3" /> Copy Python
                </button>
              </div>
              <pre className="p-4 text-xs font-mono text-slate-800 overflow-x-auto leading-relaxed">
                {APPENDIX_C_PYTHON}
              </pre>
            </div>

            <div className="lg:col-span-6 space-y-6">
              {/* Cyclomatic Complexity Calculator */}
              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#0F294A]">
                  White-Box Cyclomatic Complexity: V(G) = E − N + 2
                </h3>
                <div className="grid grid-cols-3 gap-3 items-end">
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">Edges (E)</label>
                    <input
                      type="number"
                      min={1}
                      value={edges}
                      onChange={(e) => setEdges(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">Nodes (N)</label>
                    <input
                      type="number"
                      min={1}
                      value={nodes}
                      onChange={(e) => setNodes(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded"
                    />
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded p-2 text-center">
                    <div className="text-[11px] text-slate-500">V(G) Paths</div>
                    <div className="text-lg font-bold font-mono text-[#0F294A] tabular-nums">
                      {Math.max(1, edges - nodes + 2)}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  For EligibilityService.checkStudent() (4 decision predicates: Active, Dues, Deadline, Duplicate), E=11, N=9 → V(G) = 4 independent paths (+1 base = 5 branches).
                </p>
              </div>

              {/* Appendix D Report Submission Checklist */}
              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#0F294A]">
                  Appendix D: Report Submission Checklist
                </h3>
                <div className="space-y-2">
                  {APPENDIX_D_CHECKLIST.map((item, idx) => (
                    <label
                      key={item}
                      className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(checklistState[idx])}
                        onChange={() =>
                          setChecklistState((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                        className="mt-0.5 accent-[#1B3B6F]"
                      />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Exact Procedure Steps, Sample Output & Result */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#0F294A]">Procedure</h2>
          <ol className="space-y-2 text-sm text-slate-700">
            {currentExp.procedure.map((p) => (
              <li key={p.step} className="flex items-start gap-3">
                <span className="font-mono text-xs font-bold text-[#1B3B6F] mt-0.5 w-6 shrink-0 tabular-nums">
                  {p.step}.
                </span>
                <span>{p.text}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="space-y-2.5">
            <h2 className="text-base font-semibold text-[#0F294A]">
              Sample Output / Expected Observation
            </h2>
            <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
              {currentExp.observations.map((obs) => (
                <li key={obs} className="leading-relaxed">
                  {obs}
                </li>
              ))}
            </ul>
          </div>
          <div className="pt-3 border-t border-slate-200">
            <h3 className="text-sm font-bold text-[#0F294A]">Result</h3>
            <p className="text-xs text-slate-700 mt-1 leading-relaxed">{currentExp.result}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
