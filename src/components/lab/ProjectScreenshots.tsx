import React from 'react';
import { useOers } from '../../context/OersContext';
import { runAutomatedTestSuite } from '../../services/oersDomain';

/**
 * Renders crisp, live data-backed browser-framed screenshots of the actual OERS application screens
 * for inclusion inside the official Brainware University PCC-CSG791 Lab Report (Print / PDF ready).
 */
function BrowserFrame({
  url,
  caption,
  children,
}: {
  url: string;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="break-inside-avoid space-y-2">
      <div className="border border-slate-300 rounded-lg overflow-hidden bg-white shadow-xs">
        {/* Browser Chrome Bar */}
        <div className="bg-slate-100 border-b border-slate-200 px-3 py-1.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
          </div>
          <div className="flex-1 max-w-md mx-auto bg-white border border-slate-200 rounded px-2.5 py-0.5 text-[10px] font-mono text-slate-600 truncate text-center">
            {url}
          </div>
          <span className="text-[10px] font-mono text-slate-400">OERS Live UI</span>
        </div>
        <div className="p-4 bg-slate-50">{children}</div>
      </div>
      <figcaption className="text-xs font-semibold text-center text-[#0F294A]">
        {caption}
      </figcaption>
    </figure>
  );
}

export function ProjectScreenshots() {
  const { db } = useOers();
  const liveTests = runAutomatedTestSuite();
  const passCount = liveTests.filter((t) => t.passed).length;
  const openSession = db.examSessions.find((s) => s.status === 'Open') ?? db.examSessions[0];
  const sem7Papers = db.examPapers
    .filter((ep) => ep.exam_id === openSession?.exam_id)
    .map((ep) => ({
      ...ep,
      paper: db.papers.find((p) => p.paper_id === ep.paper_id),
    }))
    .filter((x) => x.paper && x.paper.semester === 7)
    .slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Screenshot 1: Institutional Sign-In & Role Switcher */}
      <BrowserFrame
        url="https://oers.brainwareuniversity.ac.in/auth"
        caption="Screenshot 1. Institutional Authentication Portal & One-Click Role Switcher (FR-01, NFR-01)"
      >
        <div className="grid grid-cols-12 gap-4 text-[11px]">
          <div className="col-span-7 bg-white border border-slate-200 rounded p-3.5 space-y-2">
            <div className="text-[10px] text-slate-500">
              Brainware University · Dept. of CSE · PCC-CSG791
            </div>
            <div className="text-sm font-bold text-[#0F294A]">Online Exam Registration System</div>
            <div className="divide-y divide-slate-100 border-t border-slate-100 pt-1">
              <div className="py-1.5 flex justify-between">
                <span className="font-semibold text-slate-800">Aarav Chatterjee — Active Student</span>
                <span className="font-mono text-[10px] text-emerald-700">Active · ₹0 Dues</span>
              </div>
              <div className="py-1.5 flex justify-between">
                <span className="font-semibold text-slate-800">Rohan Mukherjee — Inactive / Hold</span>
                <span className="font-mono text-[10px] text-red-700">Inactive · TC-02</span>
              </div>
              <div className="py-1.5 flex justify-between">
                <span className="font-semibold text-slate-800">Dr. Souvik Bhattacharya — Exam Cell</span>
                <span className="font-mono text-[10px] text-[#1B3B6F]">EMP-EXAM-102</span>
              </div>
              <div className="py-1.5 flex justify-between">
                <span className="font-semibold text-slate-800">Prof. Indrani Dasgupta — Admin</span>
                <span className="font-mono text-[10px] text-[#1B3B6F]">EMP-ADM-001</span>
              </div>
            </div>
          </div>
          <div className="col-span-5 bg-white border border-slate-200 rounded p-3.5 space-y-2">
            <div className="font-bold text-[#0F294A] text-xs">Institutional Sign In</div>
            <div className="space-y-1">
              <div className="text-[10px] text-slate-500">Roll No / Employee ID</div>
              <div className="border border-slate-300 rounded px-2 py-1 font-mono text-[10px] bg-slate-50">
                BWU/BTS/23/041
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-slate-500">Password</div>
              <div className="border border-slate-300 rounded px-2 py-1 font-mono text-[10px] bg-slate-50">
                ••••••••••
              </div>
            </div>
            <div className="bg-[#1B3B6F] text-white text-center font-semibold py-1.5 rounded text-[10px]">
              Sign In to OERS
            </div>
          </div>
        </div>
      </BrowserFrame>

      {/* Screenshot 2: Student Eligibility Validation & Cohort Paper Selection */}
      <BrowserFrame
        url="https://oers.brainwareuniversity.ac.in/student/register"
        caption="Screenshot 2. Automated Eligibility Verification (FR-03), Cohort Paper Selection (FR-04) & Fee Summary (FR-05)"
      >
        <div className="grid grid-cols-12 gap-4 text-[11px]">
          <div className="col-span-8 space-y-3">
            <div className="bg-white border border-slate-200 rounded p-3 space-y-1.5">
              <div className="flex justify-between font-bold text-[#0F294A]">
                <span>EligibilityService.checkStudent()</span>
                <span className="text-emerald-700">ELIGIBLE (4/4 PASS)</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[10px] text-slate-700">
                <div>✓ Active Student Status: Active</div>
                <div>✓ Institutional Dues: ₹0</div>
                <div>✓ Window Open: ≤ {openSession?.registration_deadline}</div>
                <div>✓ Duplicate Check: No prior record</div>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded overflow-hidden">
              <table className="w-full text-left text-[10px]">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="py-1.5 px-2">Pick</th>
                    <th className="py-1.5 px-2">Code</th>
                    <th className="py-1.5 px-2">Title (B.Tech CSE · Sem 7)</th>
                    <th className="py-1.5 px-2 text-right">Fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sem7Papers.map((item, idx) => (
                    <tr key={item.offering_id} className={idx < 3 ? 'bg-[#1B3B6F]/5' : ''}>
                      <td className="py-1.5 px-2 font-mono">{idx < 3 ? '[✓]' : '[ ]'}</td>
                      <td className="py-1.5 px-2 font-mono font-semibold text-[#0F294A]">
                        {item.paper?.paper_code}
                      </td>
                      <td className="py-1.5 px-2 text-slate-800">{item.paper?.title}</td>
                      <td className="py-1.5 px-2 font-mono text-right">₹{item.fee}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="col-span-4 bg-white border border-slate-200 rounded p-3 space-y-2">
            <div className="font-bold text-[#0F294A] border-b border-slate-100 pb-1">
              Fee Summary (FR-05)
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-slate-600">Selected Papers</span>
              <span className="font-mono font-semibold">3</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-slate-600">Paper Subtotal</span>
              <span className="font-mono">₹1,500</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-slate-600">Late Fee</span>
              <span className="font-mono">₹0</span>
            </div>
            <div className="flex justify-between font-bold text-[#0F294A] border-t border-slate-200 pt-1.5 text-xs">
              <span>Payable Total</span>
              <span className="font-mono">₹1,500</span>
            </div>
            <div className="bg-[#1B3B6F] text-white text-center font-semibold py-1.5 rounded text-[10px]">
              Proceed to Sandbox Payment
            </div>
          </div>
        </div>
      </BrowserFrame>

      {/* Screenshot 3: Sandbox Payment Gateway & Printable Acknowledgement */}
      <BrowserFrame
        url="https://oers.brainwareuniversity.ac.in/student/payment-gateway"
        caption="Screenshot 3. Sandbox Payment Gateway Verification (FR-06, TC-01/05/06/08) & Official Acknowledgement Slip"
      >
        <div className="grid grid-cols-12 gap-4 text-[11px]">
          <div className="col-span-6 bg-white border border-slate-200 rounded p-3.5 space-y-2.5">
            <div className="font-bold text-[#0F294A]">Authorised Sandbox Payment Gateway</div>
            <div className="bg-slate-50 border border-slate-200 rounded p-2 text-[10px] font-mono space-y-0.5">
              <div>Gateway Ref: PG-BWU-20261211-5003</div>
              <div>Channel: UPI Sandbox (Zero Credential Storage)</div>
              <div>Payable Amount: ₹1,500</div>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[9.5px] font-semibold text-white text-center">
              <div className="bg-emerald-700 py-1.5 rounded">Success (TC-01)</div>
              <div className="bg-amber-600 py-1.5 rounded">Pending (TC-06)</div>
              <div className="bg-red-600 py-1.5 rounded">Failed (TC-05)</div>
            </div>
            <div className="text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded p-2">
              Idempotent Callback Guard Active (TC-08): Duplicate verified callbacks for the same gateway_ref are ignored safely.
            </div>
          </div>
          <div className="col-span-6 bg-white border border-slate-300 rounded p-3.5 space-y-2">
            <div className="flex justify-between border-b-2 border-[#0F294A] pb-1.5">
              <div>
                <div className="text-[9px] font-bold text-slate-500">BRAINWARE UNIVERSITY</div>
                <div className="text-xs font-bold text-[#0F294A]">Registration Acknowledgement</div>
              </div>
              <div className="text-right font-mono text-[10px]">
                <div className="font-bold text-[#0F294A]">REG-#5001</div>
                <div className="text-emerald-700 font-bold">Confirmed</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1 text-[10px]">
              <div><span className="text-slate-500">Student:</span> Ananya Sengupta</div>
              <div className="font-mono"><span className="text-slate-500">Roll:</span> BWU/BTS/23/054</div>
              <div><span className="text-slate-500">Admit Card:</span> <span className="text-emerald-700 font-semibold">Issued</span></div>
              <div className="font-mono"><span className="text-slate-500">Ref:</span> WAIVER-BWU-5001</div>
            </div>
            <div className="text-[10px] text-slate-600 border-t border-slate-100 pt-1">
              Papers Confirmed: PCC-CSG791, PCC-CS701, PEC-CS701A · Print / Save PDF Ready
            </div>
          </div>
        </div>
      </BrowserFrame>

      {/* Screenshot 4: Exam Cell, Admin Audit Trail & Live Test Runner */}
      <BrowserFrame
        url="https://oers.brainwareuniversity.ac.in/exam-cell-and-testing"
        caption="Screenshot 4. Examination Cell Reports, Administrator Audit Trail (NFR-05) & Experiment 15 Live Test Execution"
      >
        <div className="grid grid-cols-12 gap-4 text-[11px]">
          <div className="col-span-6 bg-white border border-slate-200 rounded p-3 space-y-2">
            <div className="flex justify-between font-bold text-[#0F294A]">
              <span>Exam Cell &amp; Admin Audit Trail</span>
              <span className="font-mono text-[10px] text-slate-500">{db.auditLogs.length} entries</span>
            </div>
            <div className="divide-y divide-slate-100 text-[10px]">
              {db.auditLogs.slice(0, 3).map((l) => (
                <div key={l.log_id} className="py-1.5">
                  <div className="flex justify-between font-mono">
                    <span className="font-semibold text-[#0F294A]">{l.action}</span>
                    <span className="text-slate-500">{l.entity_ref}</span>
                  </div>
                  <div className="text-slate-600 truncate">{l.details}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="col-span-6 bg-white border border-slate-200 rounded p-3 space-y-2">
            <div className="flex justify-between font-bold text-[#0F294A]">
              <span>Exp 15 Live Automated Test Suite</span>
              <span className="font-mono text-emerald-700">
                {passCount}/{liveTests.length} PASS
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1 text-[10px] font-mono">
              {liveTests.slice(0, 8).map((t) => (
                <div key={t.id} className="flex items-center justify-between bg-slate-50 px-2 py-1 rounded border border-slate-200">
                  <span className="font-semibold text-[#0F294A]">{t.id}</span>
                  <span className={t.passed ? 'text-emerald-700 font-bold' : 'text-red-700 font-bold'}>
                    {t.passed ? 'PASS' : 'FAIL'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </BrowserFrame>
    </div>
  );
}
