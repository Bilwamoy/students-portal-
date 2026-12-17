import React, { useRef } from 'react';
import { Download } from 'lucide-react';

export function ArchitectureDiagram() {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const downloadSvg = () => {
    if (!svgRef.current) return;
    const source = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'OERS_Full_System_Architecture_Diagram.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden break-inside-avoid">
      <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
        <div className="text-xs font-bold text-[#0F294A]">
          Figure A1. Full System Architecture — Online Exam Registration System (OERS)
        </div>
        <button
          type="button"
          onClick={downloadSvg}
          className="px-2.5 py-1 text-xs font-semibold text-[#1B3B6F] border border-[#1B3B6F]/30 hover:bg-[#1B3B6F]/5 rounded inline-flex items-center gap-1.5 no-print"
        >
          <Download className="w-3.5 h-3.5" />
          Export SVG
        </button>
      </div>
      <div className="p-4 overflow-x-auto bg-white">
        <svg ref={svgRef} viewBox="0 0 920 510" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <marker id="arch-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#1B3B6F" />
            </marker>
          </defs>
          <rect width="920" height="510" fill="#FFFFFF" />
          <text x="460" y="24" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0F294A">
            OERS — LAYERED SOFTWARE ARCHITECTURE (REACT 19 + TYPESCRIPT + DOMAIN SERVICES)
          </text>

          {/* TIER 1: ACTORS */}
          <rect x="24" y="40" width="872" height="66" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
          <text x="38" y="57" fontSize="9.5" fontWeight="700" fill="#475569">TIER 1 — EXTERNAL ACTORS &amp; STAKEHOLDERS</text>
          {[
            { x: 42, w: 190, t: 'Student / Candidate', s: 'Login, Eligibility, Paper Pick, Pay' },
            { x: 252, w: 190, t: 'Examination Cell Staff', s: 'Sessions, Fees, Exceptions, Reports' },
            { x: 462, w: 190, t: 'System Administrator', s: 'RBAC Users, Policy Rules, Audit' },
            { x: 672, w: 206, t: 'Sandbox Payment Gateway', s: 'Verified Callbacks (Idempotent)' },
          ].map((a) => (
            <g key={a.t}>
              <rect x={a.x} y="64" width={a.w} height="34" rx="4" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.2" />
              <text x={a.x + a.w / 2} y="79" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F294A">{a.t}</text>
              <text x={a.x + a.w / 2} y="92" textAnchor="middle" fontSize="8.5" fill="#475569">{a.s}</text>
            </g>
          ))}

          {/* Connectors Tier 1 -> Tier 2 */}
          {[137, 347, 557, 775].map((x) => (
            <line key={x} x1={x} y1="106" x2={x} y2="128" stroke="#1B3B6F" strokeWidth="1.2" markerEnd="url(#arch-arrow)" />
          ))}

          {/* TIER 2: PRESENTATION LAYER */}
          <rect x="24" y="130" width="872" height="106" rx="6" fill="#FFFFFF" stroke="#1B3B6F" strokeWidth="1.4" />
          <rect x="24" y="130" width="872" height="22" rx="6" fill="#0F294A" />
          <text x="38" y="145" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
            TIER 2 — PRESENTATION &amp; WORKSPACE SHELL LAYER (App.tsx · Role-Based Access Guard · Tailwind CSS v4)
          </text>
          {[
            { x: 38, w: 155, t: 'AuthScreen', s: 'Institutional Sign-In\nPassword Reset\nViva Role Switcher' },
            { x: 207, w: 162, t: 'StudentPortal', s: 'Exam Schedule (FR-02)\n7-Step Reg Wizard\nGateway Modal & Slip' },
            { x: 383, w: 162, t: 'ExamCellPortal', s: 'Session & Paper Setup\nExceptions & Admit\nCSV Reports' },
            { x: 559, w: 155, t: 'AdminPortal', s: 'Student/Staff CRUD\nPolicy Configurator\nAudit Trail (NFR-05)' },
            { x: 728, w: 154, t: 'Lab & Report Hub', s: 'Experiments 1–15\nSVG UML & COCOMO\nLive TC-01..08 & PDF' },
          ].map((m) => (
            <g key={m.t}>
              <rect x={m.x} y="160" width={m.w} height="66" rx="4" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.1" />
              <text x={m.x + m.w / 2} y="176" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F294A">{m.t}</text>
              {m.s.split('\n').map((line, i) => (
                <text key={line} x={m.x + m.w / 2} y={191 + i * 12} textAnchor="middle" fontSize="8.5" fill="#475569">{line}</text>
              ))}
            </g>
          ))}

          {/* Connectors Tier 2 -> Tier 3 */}
          <line x1="288" y1="236" x2="288" y2="262" stroke="#1B3B6F" strokeWidth="1.3" markerEnd="url(#arch-arrow)" />
          <line x1="636" y1="236" x2="636" y2="262" stroke="#1B3B6F" strokeWidth="1.3" markerEnd="url(#arch-arrow)" />

          {/* TIER 3: STATE & DOMAIN SERVICE LAYER */}
          <rect x="24" y="264" width="872" height="114" rx="6" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.4" />
          <rect x="24" y="264" width="872" height="22" rx="6" fill="#0F766E" />
          <text x="38" y="279" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
            TIER 3 — APPLICATION STATE (OersContext) &amp; PURE TYPESCRIPT DOMAIN SERVICE LAYER (oersDomain.ts)
          </text>
          {[
            { x: 38, w: 196, t: '«interface» EligibilityService', s: 'checkStudent() · isRegistrationOpen()\nvalidatePaperSet() · getEligibleOfferings()\nEnforces Active, Dues, Deadline, Duplicate' },
            { x: 248, w: 186, t: 'FeeService (FR-05)', s: 'calculateTotalFee() · calculateBreakdown()\nApplies ExamPaper.fee, Late Fee\n& Approved Fee-Waiver Rules' },
            { x: 448, w: 206, t: '«interface» PaymentGateway', s: 'generateGatewayRef() · verifyCallback()\nHandles Success / Failed / Pending\n& TC-08 Idempotent Replay Protection' },
            { x: 668, w: 214, t: 'Audit & Test Runner Engine', s: 'appendAudit() (NFR-05 Logging)\nrunAutomatedTestSuite()\nExecutes TC-01..08 & Appendix C Units' },
          ].map((svc) => (
            <g key={svc.t}>
              <rect x={svc.x} y="295" width={svc.w} height="73" rx="4" fill="#F0FDFA" stroke="#0F766E" strokeWidth="1.1" />
              <text x={svc.x + svc.w / 2} y="311" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0F294A">{svc.t}</text>
              {svc.s.split('\n').map((line, i) => (
                <text key={line} x={svc.x + svc.w / 2} y={326 + i * 13} textAnchor="middle" fontSize="8.3" fill="#334155">{line}</text>
              ))}
            </g>
          ))}

          {/* Connectors Tier 3 -> Tier 4 */}
          <line x1="460" y1="378" x2="460" y2="402" stroke="#1B3B6F" strokeWidth="1.3" markerEnd="url(#arch-arrow)" />

          {/* TIER 4: PERSISTENCE LAYER */}
          <rect x="24" y="404" width="872" height="90" rx="6" fill="#FEFCE8" stroke="#B45309" strokeWidth="1.4" />
          <text x="38" y="422" fontSize="9.5" fontWeight="700" fill="#78350F">
            TIER 4 — NORMALIZED RELATIONAL DATA STORE (Appendix A Schema · Browser localStorage · Seed Resettable)
          </text>
          {[
            'Student\n(PK, UQ roll_no)',
            'StaffUser\n(PK, UQ emp_id)',
            'ExamSession\n(PK, deadline)',
            'Paper\n(PK, UQ code)',
            'ExamPaper\n(UQ exam,paper)',
            'Registration\n(UQ stud,exam)',
            'RegDetail\n(UQ reg,offer)',
            'Payment\n(UQ gw_ref)',
            'Exception &\nAuditLog',
          ].map((tbl, idx) => {
            const x = 36 + idx * 95;
            return (
              <g key={tbl}>
                <rect x={x} y="432" width="88" height="48" rx="4" fill="#FFFFFF" stroke="#D97706" strokeWidth="1.1" />
                {tbl.split('\n').map((line, i) => (
                  <text
                    key={line}
                    x={x + 44}
                    y={452 + i * 14}
                    textAnchor="middle"
                    fontSize={i === 0 ? '9' : '7.6'}
                    fontWeight={i === 0 ? '700' : '400'}
                    fontFamily={i === 0 ? 'sans-serif' : 'monospace'}
                    fill={i === 0 ? '#0F294A' : '#78350F'}
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function RoutingDiagram() {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const downloadSvg = () => {
    if (!svgRef.current) return;
    const source = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'OERS_Application_Routing_Diagram.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden break-inside-avoid">
      <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
        <div className="text-xs font-bold text-[#0F294A]">
          Figure A2. Complete Application Routing &amp; Role-Based Navigation Diagram
        </div>
        <button
          type="button"
          onClick={downloadSvg}
          className="px-2.5 py-1 text-xs font-semibold text-[#1B3B6F] border border-[#1B3B6F]/30 hover:bg-[#1B3B6F]/5 rounded inline-flex items-center gap-1.5 no-print"
        >
          <Download className="w-3.5 h-3.5" />
          Export SVG
        </button>
      </div>
      <div className="p-4 overflow-x-auto bg-white">
        <svg ref={svgRef} viewBox="0 0 920 430" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <marker id="rt-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
            </marker>
          </defs>
          <rect width="920" height="430" fill="#FFFFFF" />
          <text x="460" y="24" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0F294A">
            OERS — CLIENT ROUTING, RBAC GUARDS &amp; WORKSPACE STATE TRANSITIONS
          </text>

          {/* Entry Node */}
          <rect x="360" y="42" width="200" height="40" rx="20" fill="#0F294A" />
          <text x="460" y="60" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">App Entry ( / )</text>
          <text x="460" y="74" textAnchor="middle" fontSize="8.8" fill="#CBD5E1">Session Check (OersContext)</text>

          <line x1="460" y1="82" x2="460" y2="108" stroke="#334155" strokeWidth="1.2" markerEnd="url(#rt-arrow)" />

          {/* Decision Diamond */}
          <polygon points="460,108 565,134 460,160 355,134" fill="#FEF9C3" stroke="#B45309" strokeWidth="1.3" />
          <text x="460" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#78350F">Authenticated?</text>

          {/* Unauthenticated Branch */}
          <line x1="355" y1="134" x2="222" y2="134" stroke="#DC2626" strokeWidth="1.2" markerEnd="url(#rt-arrow)" />
          <text x="290" y="127" textAnchor="middle" fontSize="9" fontWeight="600" fill="#DC2626">No (auth === null)</text>
          <rect x="26" y="102" width="194" height="66" rx="6" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.2" />
          <text x="123" y="121" textAnchor="middle" fontSize="10" fontWeight="700" fill="#991B1B">AuthScreen (Public Route)</text>
          <text x="123" y="137" textAnchor="middle" fontSize="8.5" fill="#7F1D1D">• Institutional Login (FR-01)</text>
          <text x="123" y="150" textAnchor="middle" fontSize="8.5" fill="#7F1D1D">• Password Reset Flow</text>
          <text x="123" y="163" textAnchor="middle" fontSize="8.5" fill="#7F1D1D">• Quick Viva Role Switcher</text>

          {/* Authenticated -> Workspace Router */}
          <line x1="460" y1="160" x2="460" y2="190" stroke="#16A34A" strokeWidth="1.3" markerEnd="url(#rt-arrow)" />
          <text x="515" y="179" fontSize="9" fontWeight="600" fill="#16A34A">Yes · RBAC &amp; Mode Router</text>

          {/* Horizontal distribution bus */}
          <line x1="118" y1="192" x2="802" y2="192" stroke="#1B3B6F" strokeWidth="1.5" />
          {[118, 346, 574, 802].map((x) => (
            <line key={x} x1={x} y1="192" x2={x} y2="216" stroke="#1B3B6F" strokeWidth="1.3" markerEnd="url(#rt-arrow)" />
          ))}

          {/* Column 1: Student Portal */}
          <rect x="24" y="218" width="188" height="194" rx="6" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.3" />
          <text x="118" y="236" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F294A">Role: Student</text>
          <text x="118" y="249" textAnchor="middle" fontSize="8.2" fontFamily="monospace" fill="#475569">mode=oers · StudentPortal</text>
          {[
            'tab: overview → Exam Schedule',
            'tab: register → Eligibility Gate',
            '   ↳ Paper Pick & Fee Summary',
            '   ↳ Modal: Sandbox Gateway',
            'tab: registrations → History',
            '   ↳ Modal: Print Receipt Slip',
            'tab: profile → SIS & Password',
          ].map((item, i) => (
            <text key={item} x="34" y={270 + i * 19} fontSize="8.5" fill="#1E293B">{item}</text>
          ))}

          {/* Column 2: Exam Cell Portal */}
          <rect x="252" y="218" width="188" height="194" rx="6" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.3" />
          <text x="346" y="236" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F294A">Role: ExamCellStaff</text>
          <text x="346" y="249" textAnchor="middle" fontSize="8.2" fontFamily="monospace" fill="#475569">mode=oers · ExamCellPortal</text>
          {[
            'tab: sessions → Create/Publish',
            '   ↳ Paper Catalogue & Fees',
            '   ↳ Late Fee Toggle',
            'tab: exceptions → Review Queue',
            '   ↳ Approve Waiver / Hold',
            '   ↳ Admit-Card Issuance',
            'tab: reports → Prog/Paper/CSV',
          ].map((item, i) => (
            <text key={item} x="262" y={270 + i * 19} fontSize="8.5" fill="#1E293B">{item}</text>
          ))}

          {/* Column 3: Admin Portal */}
          <rect x="480" y="218" width="188" height="194" rx="6" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.3" />
          <text x="574" y="236" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F294A">Role: Administrator</text>
          <text x="574" y="249" textAnchor="middle" fontSize="8.2" fontFamily="monospace" fill="#475569">mode=oers · AdminPortal</text>
          {[
            'tab: users → Student CRUD',
            '   ↳ Live Status/Dues Toggle',
            '   ↳ Staff Role Accounts',
            'tab: policy → Min/Max Papers',
            '   ↳ Simulated Today Date',
            '   ↳ Reset Baseline Dataset',
            'tab: audit → NFR-05 Log Filter',
          ].map((item, i) => (
            <text key={item} x="490" y={270 + i * 19} fontSize="8.5" fill="#1E293B">{item}</text>
          ))}

          {/* Column 4: PCC-CSG791 Lab & Report */}
          <rect x="708" y="218" width="188" height="194" rx="6" fill="#F0FDFA" stroke="#0F766E" strokeWidth="1.3" />
          <text x="802" y="236" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F294A">Lab &amp; Report Modes</text>
          <text x="802" y="249" textAnchor="middle" fontSize="8.2" fontFamily="monospace" fill="#0F766E">mode=lab | mode=report</text>
          {[
            'LabManualHub (Exp 1–14)',
            '   ↳ Vector SVG Export',
            '   ↳ COCOMO & RMMM Tools',
            'LabManualHub (Exp 15)',
            '   ↳ Live TC-01..08 Runner',
            'Official Lab Report Mode',
            '   ↳ Print PDF / Export HTML',
          ].map((item, i) => (
            <text key={item} x="718" y={270 + i * 19} fontSize="8.5" fill="#134E4A">{item}</text>
          ))}
        </svg>
      </div>
    </div>
  );
}
