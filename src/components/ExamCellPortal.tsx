import React, { useMemo, useState } from 'react';
import { Check, Download, Plus, X } from 'lucide-react';
import { useOers } from '../context/OersContext';
import { AdmitCardStatus, ExamSessionStatus } from '../types/oers';

export type ExamCellTab = 'sessions' | 'exceptions' | 'reports';

interface ExamCellPortalProps {
  activeTab: ExamCellTab;
  onChangeTab: (tab: ExamCellTab) => void;
}

export function ExamCellPortal({ activeTab, onChangeTab }: ExamCellPortalProps) {
  const {
    db,
    createExamSession,
    updateExamSessionStatus,
    toggleExamSessionLateFee,
    addPaperAndOffering,
    attachPaperToSession,
    reviewExceptionRequest,
    updateAdmitCardStatus,
    notify,
  } = useOers();

  // New Session Form
  const [sessionName, setSessionName] = useState('');
  const [startDate, setStartDate] = useState('2027-02-10');
  const [endDate, setEndDate] = useState('2027-02-24');
  const [deadline, setDeadline] = useState('2027-01-31');
  const [sessionStatus, setSessionStatus] = useState<ExamSessionStatus>('Open');
  const [lateFeeAmount, setLateFeeAmount] = useState(250);

  // New Paper & Offering Form
  const [targetExamId, setTargetExamId] = useState<number>(db.examSessions[0]?.exam_id ?? 1);
  const [paperCode, setPaperCode] = useState('');
  const [paperTitle, setPaperTitle] = useState('');
  const [paperCredits, setPaperCredits] = useState(3);
  const [paperProgramme, setPaperProgramme] = useState('B.Tech CSE');
  const [paperSemester, setPaperSemester] = useState(7);
  const [paperFee, setPaperFee] = useState(500);
  const [paperError, setPaperError] = useState<string | null>(null);

  // Attach Existing Paper Form
  const [attachPaperId, setAttachPaperId] = useState<number>(db.papers[0]?.paper_id ?? 1);
  const [attachFee, setAttachFee] = useState(500);

  // Exception Review Notes
  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({});

  // Reports Filter
  const [reportExamId, setReportExamId] = useState<number>(db.examSessions[0]?.exam_id ?? 1);
  const [reportView, setReportView] = useState<'programme' | 'paper' | 'reconciliation'>('programme');

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionName.trim()) return;
    createExamSession({
      session_name: sessionName.trim(),
      start_date: startDate,
      end_date: endDate,
      registration_deadline: deadline,
      status: sessionStatus,
      late_fee_enabled: false,
      late_fee_amount: Number(lateFeeAmount) || 250,
    });
    setSessionName('');
  };

  const handleAddPaper = (e: React.FormEvent) => {
    e.preventDefault();
    setPaperError(null);
    const res = addPaperAndOffering(
      {
        paper_code: paperCode,
        title: paperTitle,
        credits: Number(paperCredits),
        programme: paperProgramme,
        semester: Number(paperSemester),
      },
      targetExamId,
      Number(paperFee)
    );
    if (!res.ok) {
      setPaperError(res.message);
      return;
    }
    setPaperCode('');
    setPaperTitle('');
  };

  const handleAttachPaper = (e: React.FormEvent) => {
    e.preventDefault();
    const res = attachPaperToSession(targetExamId, attachPaperId, Number(attachFee));
    if (!res.ok) {
      notify('Mapping Rejected', res.message, 'error');
    }
  };

  const paperWiseReport = useMemo(() => {
    const offerings = db.examPapers.filter((ep) => ep.exam_id === reportExamId);
    return offerings.map((ep) => {
      const paper = db.papers.find((p) => p.paper_id === ep.paper_id);
      const matchingDetails = db.registrationDetails.filter((d) => {
        if (d.offering_id !== ep.offering_id) return false;
        const reg = db.registrations.find((r) => r.registration_id === d.registration_id);
        return reg && reg.status === 'Confirmed';
      });
      const pendingDetails = db.registrationDetails.filter((d) => {
        if (d.offering_id !== ep.offering_id) return false;
        const reg = db.registrations.find((r) => r.registration_id === d.registration_id);
        return reg && reg.status === 'Pending Payment';
      });
      return {
        offering_id: ep.offering_id,
        paper_code: paper?.paper_code ?? `PAPER-${ep.paper_id}`,
        title: paper?.title ?? 'Unknown Paper',
        cohort: ep.cohort_rule,
        fee: ep.fee,
        confirmedCount: matchingDetails.length,
        pendingCount: pendingDetails.length,
      };
    });
  }, [db.examPapers, db.papers, db.registrationDetails, db.registrations, reportExamId]);

  const programmeWiseReport = useMemo(() => {
    const regs = db.registrations.filter((r) => r.exam_id === reportExamId);
    return regs.map((r) => {
      const student = db.students.find((s) => s.student_id === r.student_id);
      const count = db.registrationDetails.filter((d) => d.registration_id === r.registration_id).length;
      const payment = db.payments
        .filter((p) => p.registration_id === r.registration_id)
        .sort((a, b) => b.payment_id - a.payment_id)[0];
      return {
        reg: r,
        student,
        paperCount: count,
        payment,
      };
    });
  }, [db.registrations, db.students, db.registrationDetails, db.payments, reportExamId]);

  const exportCsv = () => {
    let csv = '';
    if (reportView === 'programme') {
      csv = 'RegistrationID,RollNo,StudentName,Programme,Semester,Papers,Status,Fee,GatewayRef,AdmitCard\n';
      programmeWiseReport.forEach(({ reg, student, paperCount, payment }) => {
        csv += `${reg.registration_id},"${student?.roll_no ?? ''}","${student?.full_name ?? ''}","${student?.programme ?? ''}",${student?.semester ?? ''},${paperCount},${reg.status},${reg.total_fee},"${payment?.gateway_ref ?? ''}",${reg.admit_card_status}\n`;
      });
    } else if (reportView === 'paper') {
      csv = 'PaperCode,Title,Cohort,Fee,ConfirmedCandidates,PendingCandidates\n';
      paperWiseReport.forEach((row) => {
        csv += `"${row.paper_code}","${row.title}","${row.cohort}",${row.fee},${row.confirmedCount},${row.pendingCount}\n`;
      });
    } else {
      csv = 'PaymentID,RegistrationID,Amount,GatewayRef,Method,Status,PaidAt\n';
      db.payments.forEach((p) => {
        csv += `${p.payment_id},${p.registration_id},${p.amount},"${p.gateway_ref}","${p.method_label}",${p.status},"${p.paid_at ?? ''}"\n`;
      });
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `OERS_${reportView}_report_session_${reportExamId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify('CSV Report Exported', `Downloaded OERS ${reportView} report.`, 'success');
  };

  const pendingExceptionCount = db.exceptions.filter((e) => e.status === 'Pending').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F294A] tracking-tight">
            Examination Cell Console
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure examination sessions, paper offerings &amp; fees, verify exceptional cases, issue admit cards, and reconcile reports.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
          {(
            [
              ['sessions', 'Sessions & Papers'],
              ['exceptions', `Exceptions & Admit Cards (${pendingExceptionCount})`],
              ['reports', 'Reports & Reconciliation'],
            ] as Array<[ExamCellTab, string]>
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

      {/* TAB 1: SESSIONS & PAPER OFFERINGS */}
      {activeTab === 'sessions' && (
        <div className="space-y-8">
          {/* Existing Sessions Table */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-[#0F294A]">
                Configured Examination Sessions (ExamSession)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-6">Session</th>
                    <th className="py-3 px-4">Exam Dates</th>
                    <th className="py-3 px-4">Deadline</th>
                    <th className="py-3 px-4">Late Fee Rule</th>
                    <th className="py-3 px-6 text-right">Status Control</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {db.examSessions.map((session) => (
                    <tr key={session.exam_id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-6">
                        <div className="font-semibold text-slate-900">{session.session_name}</div>
                        <div className="text-xs text-slate-500 font-mono">
                          exam_id=#{session.exam_id} ·{' '}
                          {db.examPapers.filter((ep) => ep.exam_id === session.exam_id).length} offerings
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {session.start_date} – {session.end_date}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-800 tabular-nums whitespace-nowrap">
                        {session.registration_deadline}
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleExamSessionLateFee(session.exam_id)}
                          className={`font-medium underline-offset-2 hover:underline ${
                            session.late_fee_enabled ? 'text-amber-700' : 'text-slate-500'
                          }`}
                        >
                          {session.late_fee_enabled
                            ? `Active (+₹${session.late_fee_amount})`
                            : `Disabled (₹${session.late_fee_amount})`}
                        </button>
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <select
                          value={session.status}
                          onChange={(e) =>
                            updateExamSessionStatus(
                              session.exam_id,
                              e.target.value as ExamSessionStatus
                            )
                          }
                          className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-md bg-white text-[#0F294A]"
                        >
                          <option value="Draft">Draft</option>
                          <option value="Open">Open</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Two-Column Creation Forms */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Create Exam Session */}
            <form
              onSubmit={handleCreateSession}
              className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
            >
              <h2 className="text-base font-semibold text-[#0F294A]">
                Create Examination Session
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Session Name
                </label>
                <input
                  type="text"
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                  placeholder="e.g. Supplementary Examination — Feb 2027"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Initial Status
                  </label>
                  <select
                    value={sessionStatus}
                    onChange={(e) => setSessionStatus(e.target.value as ExamSessionStatus)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                  >
                    <option value="Open">Open (Published)</option>
                    <option value="Draft">Draft</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Late Fee Amount (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={lateFeeAmount}
                    onChange={(e) => setLateFeeAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Save Examination Session
              </button>
            </form>

            {/* Add Paper & Session Offering */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
              <form onSubmit={handleAddPaper} className="space-y-3">
                <h2 className="text-base font-semibold text-[#0F294A]">
                  Add New Paper &amp; Session Fee Offering
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Examination Session
                  </label>
                  <select
                    value={targetExamId}
                    onChange={(e) => setTargetExamId(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                  >
                    {db.examSessions.map((s) => (
                      <option key={s.exam_id} value={s.exam_id}>
                        #{s.exam_id} · {s.session_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Paper Code
                    </label>
                    <input
                      type="text"
                      value={paperCode}
                      onChange={(e) => setPaperCode(e.target.value)}
                      placeholder="PEC-CS704"
                      className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                      required
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Paper Title
                    </label>
                    <input
                      type="text"
                      value={paperTitle}
                      onChange={(e) => setPaperTitle(e.target.value)}
                      placeholder="Software Quality & Testing"
                      className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  <div className="col-span-1">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Credits
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={paperCredits}
                      onChange={(e) => setPaperCredits(Number(e.target.value))}
                      className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Semester
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={paperSemester}
                      onChange={(e) => setPaperSemester(Number(e.target.value))}
                      className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Fee (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={paperFee}
                      onChange={(e) => setPaperFee(Number(e.target.value))}
                      className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Programme
                    </label>
                    <input
                      type="text"
                      value={paperProgramme}
                      onChange={(e) => setPaperProgramme(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md"
                    />
                  </div>
                </div>
                {paperError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2">
                    {paperError}
                  </p>
                )}
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md"
                >
                  Create Paper &amp; Offering
                </button>
              </form>

              {/* Map Existing Paper */}
              <form
                onSubmit={handleAttachPaper}
                className="pt-4 border-t border-slate-200 space-y-2.5"
              >
                <div className="text-xs font-semibold text-slate-700">
                  Or Map Existing Catalogue Paper to Selected Session
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={attachPaperId}
                    onChange={(e) => setAttachPaperId(Number(e.target.value))}
                    className="flex-1 min-w-[180px] px-2.5 py-2 text-xs border border-slate-300 rounded-md bg-white"
                  >
                    {db.papers.map((p) => (
                      <option key={p.paper_id} value={p.paper_id}>
                        {p.paper_code} — {p.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    value={attachFee}
                    onChange={(e) => setAttachFee(Number(e.target.value))}
                    className="w-24 px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 text-xs font-semibold text-[#1B3B6F] border border-[#1B3B6F]/40 hover:bg-[#1B3B6F]/5 rounded-md whitespace-nowrap"
                  >
                    Map Paper
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EXCEPTIONS & ADMIT-CARD CONTROL */}
      {activeTab === 'exceptions' && (
        <div className="space-y-8">
          {/* Exception Requests Queue */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-[#0F294A]">
                Student Eligibility &amp; Fee-Waiver Exception Queue
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Approving an Eligibility Override clears holds and activates the student; approving a Fee Waiver enables ₹0 confirmation.
              </p>
            </div>
            {db.exceptions.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No exception requests submitted.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {db.exceptions.map((ex) => {
                  const st = db.students.find((s) => s.student_id === ex.student_id);
                  const sess = db.examSessions.find((e) => e.exam_id === ex.exam_id);
                  return (
                    <div key={ex.exception_id} className="p-6 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="text-xs font-mono text-slate-500">
                            Exception #{ex.exception_id} · {ex.category} ·{' '}
                            {new Date(ex.created_at).toLocaleString('en-IN')}
                          </div>
                          <div className="text-sm font-semibold text-slate-900 mt-0.5">
                            {st?.full_name} ({st?.roll_no}) — {sess?.session_name}
                          </div>
                          <p className="text-xs text-slate-600 mt-1">{ex.reason}</p>
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            ex.status === 'Approved'
                              ? 'text-emerald-700'
                              : ex.status === 'Rejected'
                                ? 'text-red-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {ex.status}
                        </span>
                      </div>

                      {ex.status === 'Pending' ? (
                        <div className="flex flex-wrap items-center gap-2 pt-2">
                          <input
                            type="text"
                            value={reviewNotes[ex.exception_id] ?? ''}
                            onChange={(e) =>
                              setReviewNotes((prev) => ({
                                ...prev,
                                [ex.exception_id]: e.target.value,
                              }))
                            }
                            placeholder="Add verification remark..."
                            className="flex-1 min-w-[220px] px-3 py-1.5 text-xs border border-slate-300 rounded-md"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              reviewExceptionRequest(
                                ex.exception_id,
                                'Approved',
                                reviewNotes[ex.exception_id] ?? ''
                              )
                            }
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md inline-flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              reviewExceptionRequest(
                                ex.exception_id,
                                'Rejected',
                                reviewNotes[ex.exception_id] ?? ''
                              )
                            }
                            className="px-3.5 py-1.5 text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-50 rounded-md inline-flex items-center gap-1"
                          >
                            <X className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500">
                          Reviewed by {ex.reviewed_by}: {ex.review_note}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Admit-Card Policy Control */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-[#0F294A]">
                Admit-Card Issuance Control (Confirmed Registrations)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Final admit-card policy remains controlled by the Examination Cell.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-6">Reg ID</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Session</th>
                    <th className="py-3 px-4">Reg Status</th>
                    <th className="py-3 px-6 text-right">Admit-Card Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {db.registrations.map((reg) => {
                    const st = db.students.find((s) => s.student_id === reg.student_id);
                    const sess = db.examSessions.find((e) => e.exam_id === reg.exam_id);
                    return (
                      <tr key={reg.registration_id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-6 font-mono text-xs font-semibold text-[#0F294A]">
                          #{reg.registration_id}
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <div className="font-semibold text-slate-900">{st?.full_name}</div>
                          <div className="font-mono text-slate-500">{st?.roll_no}</div>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-700">{sess?.session_name}</td>
                        <td className="py-3 px-4 text-xs font-semibold text-slate-800">
                          {reg.status}
                        </td>
                        <td className="py-3 px-6 text-right">
                          <select
                            disabled={reg.status !== 'Confirmed'}
                            value={reg.admit_card_status}
                            onChange={(e) =>
                              updateAdmitCardStatus(
                                reg.registration_id,
                                e.target.value as AdmitCardStatus
                              )
                            }
                            className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-md bg-white disabled:bg-slate-100 disabled:text-slate-400"
                          >
                            <option value="Not Issued">Not Issued</option>
                            <option value="Eligible">Eligible</option>
                            <option value="Issued">Issued</option>
                          </select>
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

      {/* TAB 3: REPORTS & PAYMENT RECONCILIATION */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={reportExamId}
                onChange={(e) => setReportExamId(Number(e.target.value))}
                className="px-3 py-2 text-xs font-medium border border-slate-300 rounded-md bg-white"
              >
                {db.examSessions.map((s) => (
                  <option key={s.exam_id} value={s.exam_id}>
                    {s.session_name}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
                {(
                  [
                    ['programme', 'Programme-Wise'],
                    ['paper', 'Paper-Wise'],
                    ['reconciliation', 'Payment Reconciliation'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setReportView(key)}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
                      reportView === key
                        ? 'bg-white text-[#0F294A] shadow-xs'
                        : 'text-slate-600 hover:text-[#0F294A]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={exportCsv}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Download CSV
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            {reportView === 'programme' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-6">Reg ID</th>
                      <th className="py-3 px-4">Student &amp; Roll No</th>
                      <th className="py-3 px-4">Programme / Sem</th>
                      <th className="py-3 px-4 text-right">Papers</th>
                      <th className="py-3 px-4 text-right">Fee</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-6">Admit Card</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {programmeWiseReport.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-500">
                          No registrations recorded for this examination session.
                        </td>
                      </tr>
                    ) : (
                      programmeWiseReport.map(({ reg, student, paperCount }) => (
                        <tr key={reg.registration_id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-6 font-mono font-semibold text-[#0F294A]">
                            #{reg.registration_id}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-900">{student?.full_name}</div>
                            <div className="font-mono text-slate-500">{student?.roll_no}</div>
                          </td>
                          <td className="py-3 px-4 text-slate-700">
                            {student?.programme} · Sem {student?.semester}
                          </td>
                          <td className="py-3 px-4 font-mono text-right tabular-nums">
                            {paperCount}
                          </td>
                          <td className="py-3 px-4 font-mono text-right tabular-nums font-semibold">
                            ₹{reg.total_fee.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-800">{reg.status}</td>
                          <td className="py-3 px-6 text-slate-700">{reg.admit_card_status}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {reportView === 'paper' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-6">Paper Code</th>
                      <th className="py-3 px-4">Title</th>
                      <th className="py-3 px-4">Cohort Rule</th>
                      <th className="py-3 px-4 text-right">Fee</th>
                      <th className="py-3 px-4 text-right">Confirmed</th>
                      <th className="py-3 px-6 text-right">Pending</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {paperWiseReport.map((row) => (
                      <tr key={row.offering_id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-6 font-mono font-semibold text-[#0F294A]">
                          {row.paper_code}
                        </td>
                        <td className="py-3 px-4 text-slate-800">{row.title}</td>
                        <td className="py-3 px-4 text-slate-600">{row.cohort}</td>
                        <td className="py-3 px-4 font-mono text-right tabular-nums">
                          ₹{row.fee.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 font-mono text-right tabular-nums font-semibold text-emerald-700">
                          {row.confirmedCount}
                        </td>
                        <td className="py-3 px-6 font-mono text-right tabular-nums text-amber-700">
                          {row.pendingCount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {reportView === 'reconciliation' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-6">Payment ID</th>
                      <th className="py-3 px-4">Reg ID</th>
                      <th className="py-3 px-4">Gateway Ref (UNIQUE)</th>
                      <th className="py-3 px-4">Channel</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-6">Paid At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {db.payments.map((p) => (
                      <tr key={p.payment_id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-6 font-mono font-semibold text-[#0F294A]">
                          #{p.payment_id}
                        </td>
                        <td className="py-3 px-4 font-mono">#{p.registration_id}</td>
                        <td className="py-3 px-4 font-mono text-slate-800">{p.gateway_ref}</td>
                        <td className="py-3 px-4 text-slate-600">{p.method_label}</td>
                        <td className="py-3 px-4 font-mono text-right tabular-nums font-semibold">
                          ₹{p.amount.toLocaleString('en-IN')}
                        </td>
                        <td
                          className={`py-3 px-4 font-semibold ${
                            p.status === 'Success'
                              ? 'text-emerald-700'
                              : p.status === 'Pending'
                                ? 'text-amber-700'
                                : 'text-red-700'
                          }`}
                        >
                          {p.status}
                        </td>
                        <td className="py-3 px-6 font-mono text-slate-500 tabular-nums">
                          {p.paid_at ? new Date(p.paid_at).toLocaleString('en-IN') : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
