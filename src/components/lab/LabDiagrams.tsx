import React, { useRef } from 'react';
import { Download } from 'lucide-react';

interface LabDiagramProps {
  figureNumber: number;
  title: string;
}

export function LabDiagram({ figureNumber, title }: LabDiagramProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `OERS_Figure_${figureNumber}_${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderSvgContent = () => {
    switch (figureNumber) {
      case 1:
        // Figure 1: Context Diagram
        return (
          <svg ref={svgRef} viewBox="0 0 880 300" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
              </marker>
            </defs>
            <rect width="880" height="300" fill="#FFFFFF" />
            <text x="440" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">ONLINE EXAM REGISTRATION — CONTEXT DIAGRAM</text>
            {/* Central System */}
            <rect x="345" y="102" width="190" height="64" rx="6" fill="#DCFCE7" stroke="#0F766E" strokeWidth="1.5" />
            <text x="440" y="130" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F294A">ONLINE EXAM</text>
            <text x="440" y="148" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F294A">REGISTRATION SYSTEM</text>
            {/* Left Actors */}
            <ellipse cx="120" cy="86" rx="92" ry="28" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.3" />
            <text x="120" y="83" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F294A">Student / Candidate</text>
            <text x="120" y="98" textAnchor="middle" fontSize="9.5" fill="#475569">Login, select papers, register</text>

            <ellipse cx="120" cy="186" rx="92" ry="26" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.3" />
            <text x="120" y="183" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F294A">Administrator</text>
            <text x="120" y="198" textAnchor="middle" fontSize="9.5" fill="#475569">Manage roles and access</text>

            {/* Right Actors */}
            <ellipse cx="755" cy="76" rx="95" ry="26" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.3" />
            <text x="755" y="73" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F294A">Examination Cell</text>
            <text x="755" y="88" textAnchor="middle" fontSize="9.5" fill="#475569">Configure sessions &amp; rules</text>

            <ellipse cx="755" cy="158" rx="95" ry="26" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.3" />
            <text x="755" y="155" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F294A">Payment Gateway</text>
            <text x="755" y="170" textAnchor="middle" fontSize="9.5" fill="#475569">Verified payment status</text>

            <rect x="655" y="218" width="200" height="46" rx="4" fill="#FEF9C3" stroke="#B45309" strokeWidth="1.3" />
            <text x="755" y="238" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#78350F">Student, Exam, Paper,</text>
            <text x="755" y="254" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#78350F">Registration, Payment Data</text>

            {/* Arrows */}
            <line x1="212" y1="84" x2="345" y2="116" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arrow)" />
            <text x="278" y="92" textAnchor="middle" fontSize="9.5" fill="#334155">Registration request</text>
            <line x1="345" y1="136" x2="210" y2="104" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arrow)" />
            <text x="278" y="132" textAnchor="middle" fontSize="9.5" fill="#334155">Eligibility, receipt, status</text>

            <line x1="212" y1="184" x2="345" y2="154" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arrow)" />
            <text x="280" y="182" textAnchor="middle" fontSize="9.5" fill="#334155">User / role management</text>

            <line x1="535" y1="112" x2="660" y2="78" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arrow)" />
            <text x="598" y="84" textAnchor="middle" fontSize="9.5" fill="#334155">Lists and reports</text>
            <line x1="660" y1="92" x2="535" y2="124" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arrow)" />
            <text x="605" y="118" textAnchor="middle" fontSize="9.5" fill="#334155">Exam setup, approvals</text>

            <line x1="535" y1="145" x2="660" y2="156" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arrow)" />
            <text x="598" y="144" textAnchor="middle" fontSize="9.5" fill="#334155">Payment request / result</text>

            <line x1="505" y1="166" x2="655" y2="236" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arrow)" />
            <text x="562" y="216" textAnchor="middle" fontSize="9.5" fill="#334155">Read / write</text>
          </svg>
        );

      case 2:
        // Figure 2: WBS
        return (
          <svg ref={svgRef} viewBox="0 0 880 260" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
            <rect width="880" height="260" fill="#FFFFFF" />
            <text x="440" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">OERS PROJECT — WORK BREAKDOWN STRUCTURE</text>
            <rect x="330" y="42" width="220" height="36" rx="18" fill="#DCFCE7" stroke="#0F766E" strokeWidth="1.4" />
            <text x="440" y="64" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F294A">Online Exam Registration System</text>
            {[
              { x: 90, t: '1. Initiation & Analysis', s: 'Problem, stakeholders, feasibility' },
              { x: 265, t: '2. Requirements & Design', s: 'SRS, UML, database, UI' },
              { x: 440, t: '3. Development', s: 'Login, eligibility, papers, payment' },
              { x: 615, t: '4. Testing', s: 'Unit, integration, system tests' },
              { x: 790, t: '5. Deployment & Docs', s: 'Release, training, maintenance' },
            ].map((node) => (
              <g key={node.t}>
                <line x1="440" y1="78" x2={node.x} y2="122" stroke="#64748B" strokeWidth="1.2" />
                <rect x={node.x - 78} y="122" width="156" height="34" rx="17" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.2" />
                <text x={node.x} y="143" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0F294A">{node.t}</text>
                <line x1={node.x} y1="156" x2={node.x} y2="192" stroke="#64748B" strokeWidth="1.2" />
                <rect x={node.x - 82} y="192" width="164" height="38" rx="6" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.1" />
                <text x={node.x} y="215" textAnchor="middle" fontSize="9.2" fill="#334155">{node.s}</text>
              </g>
            ))}
          </svg>
        );

      case 3:
        // Figure 3: SDLC Phases
        return (
          <svg ref={svgRef} viewBox="0 0 880 180" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arr3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
              </marker>
            </defs>
            <rect width="880" height="180" fill="#FFFFFF" />
            <text x="440" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">OERS SOFTWARE DEVELOPMENT LIFE CYCLE</text>
            {[
              { x: 78, t: 'Requirements', s: 'SRS' },
              { x: 222, t: 'Design', s: 'UML + ER' },
              { x: 366, t: 'Implementation', s: 'Modules' },
              { x: 510, t: 'Testing', s: 'Test reports' },
              { x: 654, t: 'Deployment', s: 'Release' },
              { x: 798, t: 'Maintenance', s: 'Change requests' },
            ].map((p, idx, arr) => (
              <g key={p.t}>
                <ellipse cx={p.x} cy="84" rx="60" ry="28" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.3" />
                <text x={p.x} y="80" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F294A">{p.t}</text>
                <text x={p.x} y="96" textAnchor="middle" fontSize="9.5" fill="#475569">{p.s}</text>
                {idx < arr.length - 1 && (
                  <line x1={p.x + 60} y1="84" x2={arr[idx + 1].x - 62} y2="84" stroke="#334155" strokeWidth="1.3" markerEnd="url(#arr3)" />
                )}
              </g>
            ))}
            <path d="M 798 114 C 798 156, 78 156, 78 114" fill="none" stroke="#64748B" strokeWidth="1.2" strokeDasharray="5 4" markerEnd="url(#arr3)" />
            <text x="440" y="142" textAnchor="middle" fontSize="10" fill="#475569">Iterative Feedback Loop</text>
          </svg>
        );

      case 4:
        // Figure 4: Requirements Engineering Workflow
        return (
          <svg ref={svgRef} viewBox="0 0 640 430" className="w-full max-w-xl mx-auto h-auto" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arr4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
              </marker>
            </defs>
            <rect width="640" height="430" fill="#FFFFFF" />
            <text x="320" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">REQUIREMENTS ENGINEERING WORKFLOW</text>
            {[
              { y: 58, t: 'Identify stakeholders' },
              { y: 120, t: 'Elicit needs (interviews, policy review)' },
              { y: 182, t: 'Classify FR and NFR' },
              { y: 244, t: 'Prioritise and document SRS' },
              { y: 302, t: 'Review with stakeholders' },
            ].map((s, i) => (
              <g key={s.t}>
                <rect x="175" y={s.y - 18} width="290" height="36" rx="18" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.2" />
                <text x="320" y={s.y + 4} textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F294A">{s.t}</text>
                {i < 4 && <line x1="320" y1={s.y + 18} x2="320" y2={s.y + 42} stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr4)" />}
              </g>
            ))}
            <line x1="320" y1="320" x2="320" y2="338" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr4)" />
            <polygon points="320,338 415,360 320,382 225,360" fill="#FEF9C3" stroke="#B45309" strokeWidth="1.3" />
            <text x="320" y="364" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#78350F">Clear and approved?</text>
            <line x1="320" y1="382" x2="320" y2="398" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr4)" />
            <text x="334" y="394" fontSize="9.5" fill="#16A34A" fontWeight="600">Yes</text>
            <rect x="210" y="398" width="220" height="28" rx="14" fill="#DCFCE7" stroke="#0F766E" strokeWidth="1.3" />
            <text x="320" y="416" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F294A">Baseline requirements</text>
            <path d="M 415 360 L 520 360 L 520 120 L 468 120" fill="none" stroke="#64748B" strokeWidth="1.2" strokeDasharray="5 4" markerEnd="url(#arr4)" />
            <text x="530" y="242" fontSize="10" fill="#B45309" fontWeight="600">No</text>
          </svg>
        );

      case 5:
        // Figure 5: ER Model
        return (
          <svg ref={svgRef} viewBox="0 0 880 310" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
            <rect width="880" height="310" fill="#FFFFFF" />
            <text x="440" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">OERS — ENTITY RELATIONSHIP OVERVIEW</text>
            {[
              { x: 24, y: 42, w: 180, h: 78, name: 'STUDENT', fields: ['PK student_id | roll_no (UQ)', 'name, programme, semester', 'status, dues_amount'] },
              { x: 24, y: 132, w: 180, h: 78, name: 'EXAM_SESSION', fields: ['PK exam_id | session_name', 'start_date, end_date', 'deadline, status'] },
              { x: 24, y: 222, w: 180, h: 68, name: 'PAPER', fields: ['PK paper_id | paper_code (UQ)', 'title, credits'] },
              { x: 315, y: 66, w: 200, h: 86, name: 'REGISTRATION', fields: ['PK registration_id', 'FK student_id | FK exam_id', 'status, created_at', 'UNIQUE(student_id, exam_id)'] },
              { x: 315, y: 184, w: 200, h: 82, name: 'EXAM_PAPER', fields: ['PK offering_id', 'FK exam_id | FK paper_id', 'fee, cohort_rule'] },
              { x: 635, y: 66, w: 220, h: 82, name: 'PAYMENT', fields: ['PK payment_id', 'FK registration_id', 'amount, status, gateway_ref (UQ)'] },
              { x: 635, y: 184, w: 220, h: 78, name: 'REGISTRATION_DETAIL', fields: ['PK detail_id', 'FK registration_id', 'FK offering_id'] },
            ].map((e) => (
              <g key={e.name}>
                <rect x={e.x} y={e.y} width={e.w} height={e.h} rx="4" fill="#FFFFFF" stroke="#1B3B6F" strokeWidth="1.3" />
                <rect x={e.x} y={e.y} width={e.w} height="22" rx="4" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.3" />
                <text x={e.x + e.w / 2} y={e.y + 15} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F294A">{e.name}</text>
                {e.fields.map((f, idx) => (
                  <text key={f} x={e.x + 8} y={e.y + 37 + idx * 14} fontSize="9" fontFamily="monospace" fill="#334155">{f}</text>
                ))}
              </g>
            ))}
            {/* Relationship Lines */}
            <line x1="204" y1="82" x2="315" y2="96" stroke="#334155" strokeWidth="1.2" />
            <text x="258" y="82" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F294A">1 : many</text>
            <line x1="204" y1="158" x2="315" y2="122" stroke="#334155" strokeWidth="1.2" />
            <text x="256" y="136" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F294A">1 : many</text>
            <line x1="204" y1="184" x2="315" y2="210" stroke="#334155" strokeWidth="1.2" />
            <text x="256" y="194" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F294A">1 : many</text>
            <line x1="204" y1="256" x2="315" y2="236" stroke="#334155" strokeWidth="1.2" />
            <text x="256" y="256" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F294A">1 : many</text>
            <line x1="515" y1="102" x2="635" y2="102" stroke="#334155" strokeWidth="1.2" />
            <text x="575" y="96" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F294A">1 : 0..many</text>
            <line x1="515" y1="136" x2="635" y2="210" stroke="#334155" strokeWidth="1.2" />
            <text x="582" y="168" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F294A">1 : many</text>
            <line x1="515" y1="224" x2="635" y2="224" stroke="#334155" strokeWidth="1.2" />
            <text x="575" y="218" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F294A">1 : many</text>
          </svg>
        );

      case 6:
        // Figure 6: Use Case Diagram
        return (
          <svg ref={svgRef} viewBox="0 0 740 430" className="w-full max-w-2xl mx-auto h-auto" xmlns="http://www.w3.org/2000/svg">
            <rect width="740" height="430" fill="#FFFFFF" />
            <text x="370" y="22" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">OERS — USE CASE VIEW</text>
            <rect x="270" y="34" width="380" height="384" rx="4" fill="#F8FAFC" stroke="#0F766E" strokeWidth="1.4" />
            <text x="460" y="54" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F294A">Online Exam Registration System</text>
            {[
              { y: 80, t: 'Authenticate' },
              { y: 118, t: 'View exam schedule' },
              { y: 156, t: 'Check eligibility' },
              { y: 194, t: 'Select papers' },
              { y: 232, t: 'Pay examination fee' },
              { y: 270, t: 'Confirm registration' },
              { y: 308, t: 'Configure exam session' },
              { y: 346, t: 'Generate reports' },
              { y: 384, t: 'Manage users and roles' },
            ].map((uc) => (
              <g key={uc.t}>
                <ellipse cx="460" cy={uc.y} rx="125" ry="15" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.1" />
                <text x="460" y={uc.y + 4} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0F294A">{uc.t}</text>
              </g>
            ))}
            {/* Actors */}
            {[
              { y: 162, t: 'Student' },
              { y: 232, t: 'Payment Gateway' },
              { y: 325, t: 'Exam Cell Staff' },
              { y: 384, t: 'Administrator' },
            ].map((a) => (
              <g key={a.t}>
                <rect x="40" y={a.y - 16} width="150" height="32" rx="6" fill="#FFFFFF" stroke="#1B3B6F" strokeWidth="1.3" />
                <text x="115" y={a.y + 4} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F294A">{a.t}</text>
              </g>
            ))}
            {/* Connections */}
            {[80, 118, 156, 194, 232, 270].map((y) => (
              <line key={y} x1="190" y1="162" x2="335" y2={y} stroke="#475569" strokeWidth="1.1" />
            ))}
            <line x1="190" y1="232" x2="335" y2="232" stroke="#475569" strokeWidth="1.1" />
            <line x1="190" y1="325" x2="335" y2="308" stroke="#475569" strokeWidth="1.1" />
            <line x1="190" y1="325" x2="335" y2="346" stroke="#475569" strokeWidth="1.1" />
            <line x1="190" y1="384" x2="335" y2="346" stroke="#475569" strokeWidth="1.1" />
            <line x1="190" y1="384" x2="335" y2="384" stroke="#475569" strokeWidth="1.1" />
          </svg>
        );

      case 7:
        // Figure 7: Activity Diagram / Flowchart
        return (
          <svg ref={svgRef} viewBox="0 0 760 470" className="w-full max-w-2xl mx-auto h-auto" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arr7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
              </marker>
            </defs>
            <rect width="760" height="470" fill="#FFFFFF" />
            <text x="380" y="22" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">ACTIVITY FLOW — STUDENT EXAM REGISTRATION</text>
            <rect x="200" y="34" width="120" height="28" rx="14" fill="#DCFCE7" stroke="#0F766E" strokeWidth="1.3" />
            <text x="260" y="52" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F294A">Start / Login</text>
            <line x1="260" y1="62" x2="260" y2="80" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr7)" />

            <polygon points="260,80 345,100 260,120 175,100" fill="#FEF9C3" stroke="#B45309" strokeWidth="1.2" />
            <text x="260" y="104" textAnchor="middle" fontSize="10" fontWeight="600" fill="#78350F">Eligible?</text>

            <line x1="260" y1="120" x2="260" y2="140" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr7)" />
            <text x="272" y="133" fontSize="9" fill="#16A34A" fontWeight="600">Yes</text>

            <polygon points="260,140 370,160 260,180 150,160" fill="#FEF9C3" stroke="#B45309" strokeWidth="1.2" />
            <text x="260" y="164" textAnchor="middle" fontSize="10" fontWeight="600" fill="#78350F">Registration window open?</text>

            <line x1="260" y1="180" x2="260" y2="198" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr7)" />
            <text x="272" y="192" fontSize="9" fill="#16A34A" fontWeight="600">Yes</text>

            <rect x="165" y="198" width="190" height="30" rx="15" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.2" />
            <text x="260" y="217" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0F294A">Display &amp; Select Eligible Papers</text>

            <line x1="260" y1="228" x2="260" y2="246" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr7)" />

            <polygon points="260,246 345,266 260,286 175,266" fill="#FEF9C3" stroke="#B45309" strokeWidth="1.2" />
            <text x="260" y="270" textAnchor="middle" fontSize="10" fontWeight="600" fill="#78350F">Selection valid?</text>

            <line x1="260" y1="286" x2="260" y2="304" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr7)" />
            <text x="272" y="298" fontSize="9" fill="#16A34A" fontWeight="600">Yes</text>

            <rect x="165" y="304" width="190" height="30" rx="15" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.2" />
            <text x="260" y="323" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0F294A">Calculate Fee &amp; Initiate Payment</text>

            <line x1="260" y1="334" x2="260" y2="352" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr7)" />

            <polygon points="260,352 355,372 260,392 165,372" fill="#FEF9C3" stroke="#B45309" strokeWidth="1.2" />
            <text x="260" y="376" textAnchor="middle" fontSize="10" fontWeight="600" fill="#78350F">Payment verified?</text>

            <line x1="260" y1="392" x2="260" y2="414" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr7)" />
            <text x="272" y="406" fontSize="9" fill="#16A34A" fontWeight="600">Yes</text>

            <rect x="130" y="414" width="260" height="36" rx="18" fill="#DCFCE7" stroke="#0F766E" strokeWidth="1.4" />
            <text x="260" y="436" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F294A">Save Confirmed Registration &amp; Issue Slip</text>

            {/* Failure / Alternate Branch */}
            <path d="M 345 100 L 585 100 L 585 398" fill="none" stroke="#DC2626" strokeWidth="1.1" markerEnd="url(#arr7)" />
            <text x="455" y="94" fontSize="9" fill="#DC2626" fontWeight="600">No (Ineligible / Hold)</text>

            <path d="M 370 160 L 560 160 L 560 398" fill="none" stroke="#DC2626" strokeWidth="1.1" markerEnd="url(#arr7)" />
            <text x="455" y="154" fontSize="9" fill="#DC2626" fontWeight="600">No (Closed / After Deadline)</text>

            <path d="M 345 266 L 535 266 L 535 398" fill="none" stroke="#DC2626" strokeWidth="1.1" markerEnd="url(#arr7)" />
            <text x="440" y="260" fontSize="9" fill="#DC2626" fontWeight="600">No (Empty / Invalid Papers)</text>

            <path d="M 355 372 L 510 372 L 510 398" fill="none" stroke="#D97706" strokeWidth="1.1" markerEnd="url(#arr7)" />
            <text x="432" y="366" fontSize="9" fill="#D97706" fontWeight="600">Failed / Pending</text>

            <rect x="460" y="402" width="250" height="44" rx="6" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.3" />
            <text x="585" y="421" textAnchor="middle" fontSize="10" fontWeight="700" fill="#991B1B">Show Clear Message / Hold State</text>
            <text x="585" y="436" textAnchor="middle" fontSize="9" fill="#991B1B">(Never create falsely confirmed record)</text>
          </svg>
        );

      case 8:
        // Figure 8: Class & Interface Diagram
        return (
          <svg ref={svgRef} viewBox="0 0 880 310" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
            <rect width="880" height="310" fill="#FFFFFF" />
            <text x="440" y="22" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">OERS — CLASS AND INTERFACE STRUCTURE</text>
            {[
              { x: 20, y: 74, w: 165, h: 92, head: '«abstract» User', body: ['userId, name, email', '──────────', '+ authenticate()', '+ logout()'] },
              { x: 225, y: 38, w: 175, h: 74, head: 'Student', body: ['rollNo, programme, sem', '──────────', '+ viewSchedule(), registerExam()'] },
              { x: 225, y: 126, w: 175, h: 66, head: 'ExamCellStaff', body: ['employeeId', '──────────', '+ configureExam(), verifyException()'] },
              { x: 225, y: 214, w: 175, h: 74, head: 'ExamSession', body: ['examId, deadline, status', '──────────', '+ isOpen()'] },
              { x: 455, y: 84, w: 175, h: 86, head: 'Registration', body: ['registrationId, status, totalFee', '──────────', '+ submit(), confirm()'] },
              { x: 455, y: 214, w: 195, h: 74, head: '«interface» EligibilityService', body: ['+ checkStudent()', '+ validatePaperSet()'] },
              { x: 675, y: 46, w: 185, h: 74, head: 'Paper & ExamPaper', body: ['paperId, code, title, fee', '──────────', '+ isOffered()'] },
              { x: 675, y: 146, w: 185, h: 82, head: 'Payment', body: ['paymentId, amount, status', '──────────', '+ verify(), refund()'] },
              { x: 675, y: 242, w: 185, h: 52, head: '«interface» PaymentGateway', body: ['+ initiatePayment(), verifyPayment()'] },
            ].map((cls) => (
              <g key={cls.head}>
                <rect x={cls.x} y={cls.y} width={cls.w} height={cls.h} rx="4" fill="#FFFFFF" stroke="#1B3B6F" strokeWidth="1.2" />
                <rect x={cls.x} y={cls.y} width={cls.w} height="22" rx="4" fill={cls.head.includes('interface') ? '#FEF9C3' : '#EFF6FF'} stroke="#1B3B6F" strokeWidth="1.2" />
                <text x={cls.x + cls.w / 2} y={cls.y + 15} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0F294A">{cls.head}</text>
                {cls.body.map((b, i) => (
                  <text key={b + i} x={cls.x + 8} y={cls.y + 36 + i * 13} fontSize="8.8" fontFamily="monospace" fill="#334155">{b}</text>
                ))}
              </g>
            ))}
            <line x1="185" y1="104" x2="225" y2="75" stroke="#334155" strokeWidth="1.2" />
            <line x1="185" y1="136" x2="225" y2="156" stroke="#334155" strokeWidth="1.2" />
            <line x1="400" y1="76" x2="455" y2="112" stroke="#334155" strokeWidth="1.2" />
            <line x1="400" y1="234" x2="455" y2="148" stroke="#334155" strokeWidth="1.2" />
            <line x1="542" y1="214" x2="542" y2="170" stroke="#334155" strokeWidth="1.2" strokeDasharray="4 3" />
            <line x1="630" y1="108" x2="675" y2="86" stroke="#334155" strokeWidth="1.2" />
            <line x1="630" y1="142" x2="675" y2="178" stroke="#334155" strokeWidth="1.2" />
            <line x1="765" y1="242" x2="765" y2="228" stroke="#334155" strokeWidth="1.2" strokeDasharray="4 3" />
          </svg>
        );

      case 9:
        // Figure 9: Sequence Diagram
        return (
          <svg ref={svgRef} viewBox="0 0 880 390" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arr9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1B3B6F" />
              </marker>
            </defs>
            <rect width="880" height="390" fill="#FFFFFF" />
            <text x="440" y="22" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">SEQUENCE DIAGRAM — ONLINE EXAM REGISTRATION</text>
            {[
              { x: 90, t: 'Student' },
              { x: 265, t: 'Web UI' },
              { x: 440, t: 'EligibilityService' },
              { x: 615, t: 'Database' },
              { x: 790, t: 'PaymentGateway' },
            ].map((lf) => (
              <g key={lf.t}>
                <rect x={lf.x - 62} y="36" width="124" height="30" rx="4" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.3" />
                <text x={lf.x} y="55" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F294A">{lf.t}</text>
                <line x1={lf.x} y1="66" x2={lf.x} y2="372" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="4 4" />
              </g>
            ))}
            {[
              { y: 92, from: 90, to: 265, label: '1. Login & choose exam' },
              { y: 118, from: 265, to: 440, label: '2. Check eligibility' },
              { y: 144, from: 440, to: 615, label: '3. Fetch academic status' },
              { y: 168, from: 615, to: 440, label: '4. Eligibility data', dashed: true },
              { y: 192, from: 440, to: 265, label: '5. Eligible papers', dashed: true },
              { y: 218, from: 90, to: 265, label: '6. Submit paper selection' },
              { y: 242, from: 265, to: 440, label: '7. Validate selection & fee' },
              { y: 268, from: 440, to: 790, label: '8. Initiate payment' },
              { y: 294, from: 790, to: 440, label: '9. Verified payment result', dashed: true },
              { y: 320, from: 440, to: 615, label: '10. Save registration & payment' },
              { y: 344, from: 615, to: 440, label: '11. Commit confirmation', dashed: true },
              { y: 366, from: 265, to: 90, label: '12–13. Display acknowledgement', dashed: true },
            ].map((m) => (
              <g key={m.label}>
                <line
                  x1={m.from}
                  y1={m.y}
                  x2={m.to}
                  y2={m.y}
                  stroke="#1B3B6F"
                  strokeWidth="1.2"
                  strokeDasharray={m.dashed ? '4 3' : undefined}
                  markerEnd="url(#arr9)"
                />
                <text x={(m.from + m.to) / 2} y={m.y - 5} textAnchor="middle" fontSize="9.2" fill="#0F294A" fontWeight="500">{m.label}</text>
              </g>
            ))}
          </svg>
        );

      case 10:
        // Figure 10: Prototyping Model
        return (
          <svg ref={svgRef} viewBox="0 0 880 160" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arr10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
              </marker>
            </defs>
            <rect width="880" height="160" fill="#FFFFFF" />
            <text x="440" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">OERS — PROTOTYPING MODEL</text>
            {[
              { x: 78, t: 'Collect initial reqs' },
              { x: 222, t: 'Quick UI design' },
              { x: 366, t: 'Clickable prototype' },
              { x: 510, t: 'Student/staff eval' },
              { x: 654, t: 'Refine screens' },
              { x: 798, t: 'Develop final OERS' },
            ].map((n, i, arr) => (
              <g key={n.t}>
                <rect x={n.x - 62} y="56" width="124" height="36" rx="18" fill={i === 5 ? '#DCFCE7' : '#EFF6FF'} stroke={i === 5 ? '#0F766E' : '#1B3B6F'} strokeWidth="1.2" />
                <text x={n.x} y="78" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F294A">{n.t}</text>
                {i < arr.length - 1 && (
                  <line x1={n.x + 62} y1="74" x2={arr[i + 1].x - 64} y2="74" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr10)" />
                )}
              </g>
            ))}
            <path d="M 654 92 C 654 132, 366 132, 366 94" fill="none" stroke="#64748B" strokeWidth="1.2" strokeDasharray="4 4" markerEnd="url(#arr10)" />
            <text x="510" y="138" textAnchor="middle" fontSize="9.5" fill="#475569">Feedback loop until approved</text>
          </svg>
        );

      case 11:
        // Figure 11: Documentation Traceability
        return (
          <svg ref={svgRef} viewBox="0 0 640 340" className="w-full max-w-xl mx-auto h-auto" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arr11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
              </marker>
            </defs>
            <rect width="640" height="340" fill="#FFFFFF" />
            <text x="320" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">OERS — REQUIREMENTS TO TEST TRACEABILITY</text>
            {[
              { y: 56, t: 'Stakeholder needs', bg: '#DCFCE7' },
              { y: 108, t: 'SRS — functional / quality requirements', bg: '#EFF6FF' },
              { y: 160, t: 'Design — architecture, UML, database', bg: '#EFF6FF' },
              { y: 212, t: 'Implementation modules', bg: '#EFF6FF' },
              { y: 264, t: 'Test plan and test cases (TC-01..TC-08)', bg: '#EFF6FF' },
              { y: 314, t: 'Execution and test report', bg: '#DCFCE7' },
            ].map((s, i) => (
              <g key={s.t}>
                <rect x="145" y={s.y - 16} width="350" height="32" rx="16" fill={s.bg} stroke="#1B3B6F" strokeWidth="1.2" />
                <text x="320" y={s.y + 4} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0F294A">{s.t}</text>
                {i < 5 && <line x1="320" y1={s.y + 16} x2="320" y2={s.y + 34} stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr11)" />}
              </g>
            ))}
            <path d="M 495 314 L 560 314 L 560 108 L 498 108" fill="none" stroke="#64748B" strokeWidth="1.2" strokeDasharray="5 4" markerEnd="url(#arr11)" />
            <text x="572" y="214" fontSize="9.5" fill="#475569" transform="rotate(-90 572 214)">Defect / change feedback</text>
          </svg>
        );

      case 12:
        // Figure 12: Git Workflow
        return (
          <svg ref={svgRef} viewBox="0 0 840 170" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arr12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
              </marker>
            </defs>
            <rect width="840" height="170" fill="#FFFFFF" />
            <text x="420" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">GIT VERSION CONTROL WORKFLOW</text>
            {[
              { x: 105, t: 'Working directory', s: 'Edit project files' },
              { x: 315, t: 'Staging area', s: 'git add' },
              { x: 525, t: 'Local repository', s: 'git commit' },
              { x: 735, t: 'Remote repository', s: 'git push / pull' },
            ].map((n, i, arr) => (
              <g key={n.t}>
                <ellipse cx={n.x} cy="84" rx="82" ry="30" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.3" />
                <text x={n.x} y="80" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F294A">{n.t}</text>
                <text x={n.x} y="96" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#475569">{n.s}</text>
                {i < arr.length - 1 && (
                  <line x1={n.x + 82} y1="84" x2={arr[i + 1].x - 84} y2="84" stroke="#334155" strokeWidth="1.3" markerEnd="url(#arr12)" />
                )}
              </g>
            ))}
            <path d="M 735 114 C 735 152, 105 152, 105 116" fill="none" stroke="#64748B" strokeWidth="1.2" strokeDasharray="5 4" markerEnd="url(#arr12)" />
            <text x="420" y="142" textAnchor="middle" fontSize="9.5" fill="#475569">Collaborative updates (git pull / clone · feature/registration branch)</text>
          </svg>
        );

      case 13:
        // Figure 13: Risk Cycle
        return (
          <svg ref={svgRef} viewBox="0 0 880 180" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arr13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
              </marker>
            </defs>
            <rect width="880" height="180" fill="#FFFFFF" />
            <text x="440" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">OERS — RISK MANAGEMENT (RMMM) CYCLE</text>
            {[
              { x: 80, t: 'Identify risks' },
              { x: 224, t: 'Assess P × I' },
              { x: 368, t: 'Prioritise risks' },
              { x: 512, t: 'Mitigate / avoid' },
              { x: 656, t: 'Monitor indicators' },
              { x: 800, t: 'Contingency action' },
            ].map((n, i, arr) => (
              <g key={n.t}>
                <rect x={n.x - 62} y="60" width="124" height="36" rx="18" fill={i === 5 ? '#FEE2E2' : '#EFF6FF'} stroke={i === 5 ? '#DC2626' : '#1B3B6F'} strokeWidth="1.2" />
                <text x={n.x} y="82" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F294A">{n.t}</text>
                {i < arr.length - 1 && (
                  <line x1={n.x + 62} y1="78" x2={arr[i + 1].x - 64} y2="78" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr13)" />
                )}
              </g>
            ))}
            <path d="M 800 96 C 800 148, 80 148, 80 98" fill="none" stroke="#64748B" strokeWidth="1.2" strokeDasharray="5 4" markerEnd="url(#arr13)" />
            <text x="440" y="142" textAnchor="middle" fontSize="9.5" fill="#475569">Continuous reassessment and milestone review</text>
          </svg>
        );

      case 14:
        // Figure 14: StarUML Workflow
        return (
          <svg ref={svgRef} viewBox="0 0 640 360" className="w-full max-w-xl mx-auto h-auto" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arr14" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
              </marker>
            </defs>
            <rect width="640" height="360" fill="#FFFFFF" />
            <text x="320" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">STARUML UML MODELLING WORKFLOW</text>
            {[
              { y: 54, t: 'Create UML project' },
              { y: 102, t: 'Select diagram type (Use Case / Class / Activity / Sequence)' },
              { y: 150, t: 'Add actors / classes / entities' },
              { y: 198, t: 'Connect elements and define multiplicity' },
              { y: 246, t: 'Validate labels and relationships' },
            ].map((s, i) => (
              <g key={s.t}>
                <rect x="130" y={s.y - 15} width="380" height="30" rx="15" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.2" />
                <text x="320" y={s.y + 4} textAnchor="middle" fontSize="10" fontWeight="600" fill="#0F294A">{s.t}</text>
                {i < 4 && <line x1="320" y1={s.y + 15} x2="320" y2={s.y + 32} stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr14)" />}
              </g>
            ))}
            <line x1="320" y1="261" x2="320" y2="276" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr14)" />
            <polygon points="320,276 410,296 320,316 230,296" fill="#FEF9C3" stroke="#B45309" strokeWidth="1.2" />
            <text x="320" y="300" textAnchor="middle" fontSize="10" fontWeight="600" fill="#78350F">Diagram correct?</text>
            <line x1="320" y1="316" x2="320" y2="330" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr14)" />
            <rect x="220" y="330" width="200" height="24" rx="12" fill="#DCFCE7" stroke="#0F766E" strokeWidth="1.3" />
            <text x="320" y="346" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F294A">Export and save</text>
            <path d="M 410 296 L 555 296 L 555 150 L 512 150" fill="none" stroke="#64748B" strokeWidth="1.2" strokeDasharray="5 4" markerEnd="url(#arr14)" />
            <text x="564" y="226" fontSize="9.5" fill="#B45309" fontWeight="600">No — revise</text>
          </svg>
        );

      default:
        // Figure 15: Software Testing Workflow
        return (
          <svg ref={svgRef} viewBox="0 0 680 350" className="w-full max-w-xl mx-auto h-auto" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arr15" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
              </marker>
            </defs>
            <rect width="680" height="350" fill="#FFFFFF" />
            <text x="340" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F294A">OERS — SOFTWARE TESTING WORKFLOW</text>
            {[
              { y: 54, t: 'Study SRS and design' },
              { y: 100, t: 'Prepare test plan and synthetic test data' },
              { y: 146, t: 'Unit tests (eligibility, fee calculation)' },
              { y: 192, t: 'Integration tests (registration + payment)' },
              { y: 238, t: 'System / acceptance tests (TC-01..TC-08)' },
            ].map((s, i) => (
              <g key={s.t}>
                <rect x="160" y={s.y - 15} width="320" height="30" rx="15" fill="#EFF6FF" stroke="#1B3B6F" strokeWidth="1.2" />
                <text x="320" y={s.y + 4} textAnchor="middle" fontSize="10" fontWeight="600" fill="#0F294A">{s.t}</text>
                {i < 4 && <line x1="320" y1={s.y + 15} x2="320" y2={s.y + 30} stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr15)" />}
              </g>
            ))}
            <line x1="320" y1="253" x2="320" y2="268" stroke="#334155" strokeWidth="1.2" markerEnd="url(#arr15)" />
            <polygon points="320,268 425,288 320,308 215,288" fill="#FEF9C3" stroke="#B45309" strokeWidth="1.2" />
            <text x="320" y="292" textAnchor="middle" fontSize="10" fontWeight="600" fill="#78350F">Expected result achieved?</text>
            <line x1="255" y1="300" x2="215" y2="318" stroke="#16A34A" strokeWidth="1.2" markerEnd="url(#arr15)" />
            <rect x="115" y="318" width="185" height="26" rx="13" fill="#DCFCE7" stroke="#0F766E" strokeWidth="1.3" />
            <text x="208" y="335" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F294A">Record pass and close</text>
            <line x1="385" y1="300" x2="465" y2="318" stroke="#DC2626" strokeWidth="1.2" markerEnd="url(#arr15)" />
            <rect x="415" y="318" width="175" height="26" rx="13" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.3" />
            <text x="502" y="335" textAnchor="middle" fontSize="10" fontWeight="700" fill="#991B1B">Log defect and fix</text>
            <path d="M 590 331 L 625 331 L 625 146 L 484 146" fill="none" stroke="#64748B" strokeWidth="1.2" strokeDasharray="5 4" markerEnd="url(#arr15)" />
            <text x="636" y="238" fontSize="9.5" fill="#475569" transform="rotate(-90 636 238)">Retest</text>
          </svg>
        );
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
        <div className="text-xs font-semibold text-[#0F294A]">
          Figure {figureNumber}. {title}
        </div>
        <button
          type="button"
          onClick={handleDownloadSvg}
          className="px-2.5 py-1 text-xs font-semibold text-[#1B3B6F] border border-[#1B3B6F]/30 hover:bg-[#1B3B6F]/5 rounded inline-flex items-center gap-1.5 whitespace-nowrap no-print"
        >
          <Download className="w-3.5 h-3.5" />
          Export SVG
        </button>
      </div>
      <div className="p-4 overflow-x-auto bg-white">{renderSvgContent()}</div>
    </div>
  );
}
