import React, { useMemo, useState } from 'react';
import { Plus, RotateCcw, Search } from 'lucide-react';
import { useOers } from '../context/OersContext';
import { StudentStatus } from '../types/oers';

export type AdminTab = 'users' | 'policy' | 'audit';

interface AdminPortalProps {
  activeTab: AdminTab;
  onChangeTab: (tab: AdminTab) => void;
}

export function AdminPortal({ activeTab, onChangeTab }: AdminPortalProps) {
  const {
    db,
    createStudentAccount,
    updateStudentRecord,
    createStaffAccount,
    updatePolicyConfig,
    resetDemoDatabase,
    notify,
  } = useOers();

  // Create Student Form
  const [rollNo, setRollNo] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [semester, setSemester] = useState(7);
  const [status, setStatus] = useState<StudentStatus>('Active');

  // Create Staff Form
  const [empId, setEmpId] = useState('');
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<'ExamCellStaff' | 'Administrator'>('ExamCellStaff');

  // Policy State
  const [minPapers, setMinPapers] = useState(db.policy.min_papers_per_session);
  const [maxPapers, setMaxPapers] = useState(db.policy.max_papers_per_session);
  const [allowCancel, setAllowCancel] = useState(db.policy.allow_student_cancellation);
  const [simToday, setSimToday] = useState(db.policy.simulated_today);

  // Audit Filter
  const [auditQuery, setAuditQuery] = useState('');
  const [auditRoleFilter, setAuditRoleFilter] = useState<string>('ALL');

  const filteredAuditLogs = useMemo(() => {
    const q = auditQuery.trim().toLowerCase();
    return db.auditLogs.filter((log) => {
      if (auditRoleFilter !== 'ALL' && log.actor_role !== auditRoleFilter) return false;
      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.actor_name.toLowerCase().includes(q) ||
        log.entity_ref.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q)
      );
    });
  }, [db.auditLogs, auditQuery, auditRoleFilter]);

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createStudentAccount({
      roll_no: rollNo,
      full_name: studentName.trim(),
      email: studentEmail.trim() || `${rollNo.toLowerCase().replace(/\W+/g, '.')}@bwu.edu.in`,
      programme: 'B.Tech CSE',
      semester: Number(semester),
      status,
      dues_amount: 0,
      fee_waiver_approved: false,
      demo_password: 'student123',
    });
    if (!res.ok) {
      notify('Student Creation Blocked', res.message, 'error');
      return;
    }
    setRollNo('');
    setStudentName('');
    setStudentEmail('');
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createStaffAccount({
      employee_id: empId,
      full_name: staffName.trim(),
      email: staffEmail.trim() || `${empId.toLowerCase()}@bwu.edu.in`,
      role: staffRole,
      department: staffRole === 'ExamCellStaff' ? 'Examination Cell' : 'Academic IT Systems',
      status: 'Active',
      demo_password: staffRole === 'Administrator' ? 'admin123' : 'staff123',
    });
    if (!res.ok) {
      notify('Staff Creation Blocked', res.message, 'error');
      return;
    }
    setEmpId('');
    setStaffName('');
    setStaffEmail('');
  };

  const handleSavePolicy = (e: React.FormEvent) => {
    e.preventDefault();
    updatePolicyConfig({
      min_papers_per_session: Math.max(1, Number(minPapers)),
      max_papers_per_session: Math.max(Number(minPapers), Number(maxPapers)),
      allow_student_cancellation: allowCancel,
      simulated_today: simToday,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F294A] tracking-tight">
            System Administration Console
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage institutional user accounts, role-based access (NFR-01), configurable examination policies, and the immutable audit trail (NFR-05).
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
          {(
            [
              ['users', 'Users & Roles'],
              ['policy', 'Institutional Rules'],
              ['audit', `Audit Trail (${db.auditLogs.length})`],
            ] as Array<[AdminTab, string]>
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

      {/* TAB 1: USERS & ROLES */}
      {activeTab === 'users' && (
        <div className="space-y-8">
          {/* Student Directory with Live Eligibility Toggles */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-[#0F294A]">
                Student Accounts (Live Eligibility &amp; Dues Control)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Toggle student status or dues to immediately test TC-02 eligibility blocking and fee-waiver workflows.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-6">Roll No</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Cohort</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Dues (₹)</th>
                    <th className="py-3 px-6 text-right">Fee Waiver</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {db.students.map((st) => (
                    <tr key={st.student_id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-6 font-mono font-semibold text-[#0F294A] whitespace-nowrap">
                        {st.roll_no}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{st.full_name}</div>
                        <div className="text-slate-500 font-mono">{st.email}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                        {st.programme} · Sem {st.semester}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={st.status}
                          onChange={(e) =>
                            updateStudentRecord(st.student_id, {
                              status: e.target.value as StudentStatus,
                            })
                          }
                          className="px-2 py-1 text-xs font-semibold border border-slate-300 rounded bg-white"
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                          <option value="On Hold">On Hold</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          min={0}
                          step={500}
                          value={st.dues_amount}
                          onChange={(e) =>
                            updateStudentRecord(st.student_id, {
                              dues_amount: Math.max(0, Number(e.target.value)),
                            })
                          }
                          className="w-24 px-2 py-1 text-xs font-mono text-right border border-slate-300 rounded tabular-nums"
                        />
                      </td>
                      <td className="py-3 px-6 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            updateStudentRecord(st.student_id, {
                              fee_waiver_approved: !st.fee_waiver_approved,
                            })
                          }
                          className={`text-xs font-semibold underline-offset-2 hover:underline ${
                            st.fee_waiver_approved ? 'text-emerald-700' : 'text-slate-500'
                          }`}
                        >
                          {st.fee_waiver_approved ? 'Waiver Approved' : 'Standard Fee'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Staff Accounts Table */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-[#0F294A]">
                Staff &amp; Administrator Accounts (StaffUser)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-3 px-6">Employee ID</th>
                    <th className="py-3 px-4">Full Name</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-6 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {db.staffUsers.map((st) => (
                    <tr key={st.staff_id}>
                      <td className="py-3 px-6 font-mono font-semibold text-[#0F294A]">
                        {st.employee_id}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{st.full_name}</td>
                      <td className="py-3 px-4 text-slate-700">{st.role}</td>
                      <td className="py-3 px-4 text-slate-600">{st.department}</td>
                      <td className="py-3 px-6 text-right text-emerald-700 font-semibold">
                        {st.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Create Student & Staff Forms */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form
              onSubmit={handleAddStudent}
              className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
            >
              <h3 className="text-base font-semibold text-[#0F294A]">Add Synthetic Student</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Roll No</label>
                  <input
                    type="text"
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    placeholder="BWU/BTS/23/099"
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Synthetic Candidate Name"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as StudentStatus)}
                    className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="On Hold">On Hold</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Student Account
              </button>
            </form>

            <form
              onSubmit={handleAddStaff}
              className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
            >
              <h3 className="text-base font-semibold text-[#0F294A]">Add Staff / Admin Role</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Employee ID
                  </label>
                  <input
                    type="text"
                    value={empId}
                    onChange={(e) => setEmpId(e.target.value)}
                    placeholder="EMP-EXAM-109"
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    placeholder="Staff Member Name"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                  <select
                    value={staffRole}
                    onChange={(e) =>
                      setStaffRole(e.target.value as 'ExamCellStaff' | 'Administrator')
                    }
                    className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md bg-white"
                  >
                    <option value="ExamCellStaff">ExamCellStaff</option>
                    <option value="Administrator">Administrator</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Staff Account
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: INSTITUTIONAL POLICY RULES */}
      {activeTab === 'policy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSavePolicy}
            className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-5"
          >
            <div>
              <h2 className="text-base font-semibold text-[#0F294A]">
                Configurable Institutional Regulations
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Per Course Information note: rules such as paper count bounds, cancellation permission, and evaluation date are configurable parameters.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Minimum Papers per Session
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={minPapers}
                  onChange={(e) => setMinPapers(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Maximum Papers per Session
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={maxPapers}
                  onChange={(e) => setMaxPapers(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Simulated Institutional Date (Tests TC-03 Deadline Boundary)
              </label>
              <input
                type="date"
                value={simToday}
                onChange={(e) => setSimToday(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
              />
              <p className="text-xs text-slate-500 mt-1">
                Tip: Set to <span className="font-mono">2026-12-29</span> (one day after the 2026-12-28 deadline) to demonstrate TC-03 deadline blocking live in the Student Portal.
              </p>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={allowCancel}
                onChange={(e) => setAllowCancel(e.target.checked)}
                className="w-4 h-4 accent-[#1B3B6F]"
              />
              Allow student self-service cancellation before deadline
            </label>

            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1B3B6F] hover:bg-[#0F294A] rounded-md"
            >
              Save Institutional Policy
            </button>
          </form>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0F294A]">Reset Demo Dataset</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Restores all seven relational tables (`Student`, `ExamSession`, `Paper`, `ExamPaper`, `Registration`, `RegistrationDetail`, `Payment`), exception requests, and audit logs to the clean Brainware University PCC-CSG791 seed state.
            </p>
            <button
              type="button"
              onClick={resetDemoDatabase}
              className="px-4 py-2 text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-50 rounded-md inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Clean Baseline Data
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: IMMUTABLE AUDIT TRAIL (NFR-05) */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={auditQuery}
                onChange={(e) => setAuditQuery(e.target.value)}
                placeholder="Filter by action, actor, registration ID, or gateway ref..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <select
              value={auditRoleFilter}
              onChange={(e) => setAuditRoleFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
            >
              <option value="ALL">All Actors</option>
              <option value="Student">Student</option>
              <option value="ExamCellStaff">ExamCellStaff</option>
              <option value="Administrator">Administrator</option>
              <option value="PaymentGateway">PaymentGateway</option>
            </select>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-3 px-5">Timestamp</th>
                    <th className="py-3 px-4">Actor &amp; Role</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Entity</th>
                    <th className="py-3 px-5">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAuditLogs.map((log) => (
                    <tr key={log.log_id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-5 font-mono text-slate-500 whitespace-nowrap tabular-nums">
                        {new Date(log.timestamp).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-semibold text-slate-900">{log.actor_name}</span>
                        <span className="text-slate-400"> · {log.actor_role}</span>
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-[#0F294A] whitespace-nowrap">
                        {log.action}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                        {log.entity_ref}
                      </td>
                      <td className="py-3 px-5 text-slate-700">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
