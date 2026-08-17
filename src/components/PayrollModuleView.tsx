import React, { useState } from 'react';
import { AuthUser, PayrollPeriod, PayrollRecord, Employee } from '../types';
import { MOCK_EMPLOYEES } from '../mockData';
import { PeriodManagementView } from './PeriodManagementView';
import { PayrollComputationView } from './PayrollComputationView';
import { PayrollReviewView } from './PayrollReviewView';
import { formatPHP, numberToWords } from '../utils/payrollCalculator';
import { HOSPITAL_INFO } from '../mockData';

interface PayrollModuleViewProps {
  currentUser: AuthUser | null;
  currentPeriod: PayrollPeriod;
  periods: PayrollPeriod[];
  records: PayrollRecord[];
  onSelectPeriod: (periodId: string) => void;
  onOpenCreatePeriod: () => void;
  onOpenProcessPayroll: () => void;
  onViewPayslip: (record: PayrollRecord) => void;
  onSaveDraftBatch?: () => void;
  onApproveBatch?: () => void;
  onReturnBatch?: () => void;
  onAddToast?: (toast: any) => void;
}

export const PayrollModuleView: React.FC<PayrollModuleViewProps> = ({
  currentUser,
  currentPeriod,
  periods,
  records,
  onSelectPeriod,
  onOpenCreatePeriod,
  onOpenProcessPayroll,
  onViewPayslip,
  onSaveDraftBatch,
  onApproveBatch,
  onReturnBatch,
  onAddToast,
}) => {
  // 6 Standard Functional Tabs as required by specifications
  const [activeTab, setActiveTab] = useState<
    | 'employee-payroll'
    | 'payroll-period'
    | 'payroll-computation'
    | 'payroll-review'
    | 'payroll-history'
    | 'electronic-payslips'
  >('employee-payroll');

  const [selectedEmpId, setSelectedEmpId] = useState<string>('EMP-0101');
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // History Tab Filters
  const [historySearch, setHistorySearch] = useState('');
  const [historyStatusFilter, setHistoryStatusFilter] = useState('All');

  const departments = [
    'All',
    'Medical Services',
    'Nursing',
    'Pharmacy',
    'Laboratory',
    'Radiology',
    'Administration',
    'Finance',
    'Human Resources',
  ];

  const statuses = ['All', 'Draft', 'Processing', 'For Review', 'Approved'];

  // Filtered records for Employee Payroll tab
  const filteredRecords = records.filter((r) => {
    const matchesSearch =
      r.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.position.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = deptFilter === 'All' || r.department === deptFilter;
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  // Filtered periods for Payroll History tab
  const filteredHistoryPeriods = periods.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(historySearch.toLowerCase()) || p.id.toLowerCase().includes(historySearch.toLowerCase());
    const matchesStatus = historyStatusFilter === 'All' || p.status === historyStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Currently selected record for inline payslip preview
  const activePayslipRecord = records.find((r) => r.employeeId === selectedEmpId) || records[0];

  const handlePrintCurrentPayslip = () => {
    window.print();
  };

  return (
    <div className="container-fluid p-4">
      {/* Module Title Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="badge bg-success-subtle text-success border border-success-subtle">
              Hospital Operations Module
            </span>
            <span className="text-muted small">
              {HOSPITAL_INFO.shortName}
            </span>
          </div>
          <h2 className="h4 fw-bold text-dark mb-0">
            <i className="bi bi-calculator text-success me-2"></i> Payroll Management
          </h2>
          <p className="text-muted small mb-0 mt-1">
            Active Cut-off Cycle: <strong>{currentPeriod.name}</strong> ({currentPeriod.startDate} to {currentPeriod.endDate}) • Status:{' '}
            <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle ms-1">
              {currentPeriod.status}
            </span>
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-success btn-sm"
            onClick={onOpenCreatePeriod}
          >
            <i className="bi bi-plus-circle me-1"></i> New Period
          </button>
          <button
            type="button"
            className="btn btn-success btn-sm shadow-sm fw-semibold"
            onClick={onOpenProcessPayroll}
          >
            <i className="bi bi-play-fill me-1"></i> Process Batch
          </button>
        </div>
      </div>

      {/* Bootstrap 5.3 Nav Tabs for Internal Payroll Workflow */}
      <div className="card border-0 shadow-sm rounded-3 mb-4">
        <div className="card-header bg-white border-bottom p-2">
          <ul className="nav nav-pills card-header-pills flex-wrap gap-1" style={{ fontSize: '0.85rem' }}>
            {/* 1. Employee Payroll */}
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'employee-payroll' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('employee-payroll')}
              >
                <i className="bi bi-people me-1"></i> Employee Payroll
              </button>
            </li>

            {/* 2. Payroll Period */}
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'payroll-period' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('payroll-period')}
              >
                <i className="bi bi-calendar-event me-1"></i> Payroll Period
              </button>
            </li>

            {/* 3. Computation */}
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'payroll-computation' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('payroll-computation')}
              >
                <i className="bi bi-calculator me-1"></i> Computation
              </button>
            </li>

            {/* 4. Review & Approval */}
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'payroll-review' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('payroll-review')}
              >
                <i className="bi bi-check2-all me-1"></i> Review & Approval
              </button>
            </li>

            {/* 5. Payroll History */}
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'payroll-history' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('payroll-history')}
              >
                <i className="bi bi-clock-history me-1"></i> Payroll History
              </button>
            </li>

            {/* 6. Payslips */}
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'electronic-payslips' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('electronic-payslips')}
              >
                <i className="bi bi-file-earmark-text me-1"></i> Electronic Payslips
              </button>
            </li>
          </ul>
        </div>

        {/* =================================================== */}
        {/* TAB 1: EMPLOYEE PAYROLL                             */}
        {/* =================================================== */}
        {activeTab === 'employee-payroll' && (
          <div className="card-body p-3 p-md-4">
            <div className="row g-2 align-items-center mb-3">
              <div className="col-12 col-md-5">
                <div className="input-group input-group-sm">
                  <span className="input-group-text bg-light"><i className="bi bi-search"></i></span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search employee name, ID, or position..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-6 col-md-3">
                <select
                  className="form-select form-select-sm"
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      Dept: {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-6 col-md-2">
                <select
                  className="form-select form-select-sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      Status: {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 col-md-2 text-md-end">
                <span className="text-muted small">{filteredRecords.length} Employees</span>
              </div>
            </div>

            <div className="table-responsive border rounded-3">
              <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.85rem' }}>
                <thead className="table-light text-secondary text-uppercase" style={{ fontSize: '0.72rem' }}>
                  <tr>
                    <th className="ps-3">Employee ID</th>
                    <th>Employee Name</th>
                    <th>Position</th>
                    <th>Department</th>
                    <th>Payroll Status</th>
                    <th>Gross Pay</th>
                    <th>Deductions</th>
                    <th>Net Pay</th>
                    <th className="text-end pe-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center py-4 text-muted">
                        <i className="bi bi-search me-1"></i> No matching employee payroll records found.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((rec) => (
                      <tr key={rec.id}>
                        <td className="ps-3 fw-mono text-dark fw-bold">{rec.employeeId}</td>
                        <td>
                          <div className="fw-semibold text-dark">{rec.employeeName}</div>
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>{rec.employmentStatus}</div>
                        </td>
                        <td>{rec.position}</td>
                        <td>
                          <span className="badge bg-light text-dark border">
                            {rec.department}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${
                            rec.status === 'Approved'
                              ? 'bg-success-subtle text-success border border-success-subtle'
                              : rec.status === 'For Review'
                              ? 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'
                              : 'bg-secondary-subtle text-secondary border'
                          }`}>
                            {rec.status}
                          </span>
                        </td>
                        <td className="fw-semibold text-dark">{formatPHP(rec.grossPay)}</td>
                        <td className="text-danger">-{formatPHP(rec.totalDeductions)}</td>
                        <td className="fw-bold text-success">{formatPHP(rec.netPay)}</td>
                        <td className="text-end pe-3">
                          <div className="btn-group btn-group-sm">
                            <button
                              type="button"
                              className="btn btn-outline-success"
                              onClick={() => {
                                setSelectedEmpId(rec.employeeId);
                                setActiveTab('payroll-computation');
                              }}
                              title="Compute & Edit Breakdown"
                            >
                              <i className="bi bi-calculator me-1"></i> Compute
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-secondary"
                              onClick={() => onViewPayslip(rec)}
                              title="View Official Payslip"
                            >
                              <i className="bi bi-eye"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =================================================== */}
        {/* TAB 2: PAYROLL PERIOD                               */}
        {/* =================================================== */}
        {activeTab === 'payroll-period' && (
          <div className="card-body p-3 p-md-4">
            <PeriodManagementView
              periods={periods}
              currentPeriod={currentPeriod}
              onSelectPeriod={onSelectPeriod}
              onCreatePeriod={onOpenCreatePeriod}
            />
          </div>
        )}

        {/* =================================================== */}
        {/* TAB 3: COMPUTATION                                  */}
        {/* =================================================== */}
        {activeTab === 'payroll-computation' && (
          <div className="card-body p-3 p-md-4">
            <PayrollComputationView
              initialEmployeeId={selectedEmpId}
              currentPeriod={currentPeriod}
              employees={MOCK_EMPLOYEES}
              records={records}
              onSaveComputation={(updatedRecord, submitForReview) => {
                if (onAddToast) {
                  onAddToast({
                    title: submitForReview ? 'Submitted for Review' : 'Draft Saved',
                    description: `Payroll computation for ${updatedRecord.employeeName} (${updatedRecord.employeeId}) updated.`,
                    type: submitForReview ? 'success' : 'info',
                  });
                }
              }}
              onViewPayslip={onViewPayslip}
              onNavigateToReview={() => setActiveTab('payroll-review')}
            />
          </div>
        )}

        {/* =================================================== */}
        {/* TAB 4: REVIEW & APPROVAL                            */}
        {/* =================================================== */}
        {activeTab === 'payroll-review' && (
          <div className="card-body p-3 p-md-4">
            <PayrollReviewView
              currentPeriod={currentPeriod}
              records={records}
              onApprovePayroll={() => {
                if (onApproveBatch) onApproveBatch();
              }}
              onReturnForCorrection={() => {
                if (onReturnBatch) onReturnBatch();
              }}
              onViewPayslip={onViewPayslip}
              onAddToast={onAddToast}
            />
          </div>
        )}

        {/* =================================================== */}
        {/* TAB 5: PAYROLL HISTORY                              */}
        {/* =================================================== */}
        {activeTab === 'payroll-history' && (
          <div className="card-body p-3 p-md-4">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
              <div>
                <h5 className="fw-bold text-dark mb-1">
                  <i className="bi bi-clock-history text-success me-2"></i> Payroll Cycle History
                </h5>
                <p className="text-muted small mb-0">
                  Historical records of past processed and released semi-monthly cut-offs
                </p>
              </div>

              <div className="d-flex gap-2">
                <div className="input-group input-group-sm" style={{ width: '220px' }}>
                  <span className="input-group-text bg-light"><i className="bi bi-search"></i></span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search history..."
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                  />
                </div>
                <select
                  className="form-select form-select-sm"
                  style={{ width: '140px' }}
                  value={historyStatusFilter}
                  onChange={(e) => setHistoryStatusFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Approved">Approved</option>
                  <option value="Completed">Completed</option>
                  <option value="For Review">For Review</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>

            <div className="table-responsive border rounded-3">
              <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.85rem' }}>
                <thead className="table-light text-secondary text-uppercase" style={{ fontSize: '0.72rem' }}>
                  <tr>
                    <th className="ps-3">Payroll Period</th>
                    <th>Employees</th>
                    <th>Gross Payroll</th>
                    <th>Deductions</th>
                    <th>Net Payroll</th>
                    <th>Status</th>
                    <th>Date Processed</th>
                    <th className="text-end pe-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistoryPeriods.map((p) => (
                    <tr key={p.id}>
                      <td className="ps-3">
                        <div className="fw-bold text-dark">{p.name}</div>
                        <div className="text-muted" style={{ fontSize: '0.72rem' }}>{p.startDate} to {p.endDate}</div>
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border">{p.totalEmployees} Staff</span>
                      </td>
                      <td className="fw-semibold text-dark">{formatPHP(p.totalGrossPay)}</td>
                      <td className="text-danger">-{formatPHP(p.totalDeductions)}</td>
                      <td className="fw-bold text-success">{formatPHP(p.totalNetPay)}</td>
                      <td>
                        <span className={`badge ${
                          p.status === 'Approved' || p.status === 'Completed'
                            ? 'bg-success-subtle text-success border border-success-subtle'
                            : 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="text-muted">{p.payDate}</td>
                      <td className="text-end pe-3">
                        <button
                          type="button"
                          className="btn btn-outline-success btn-sm py-1 px-2"
                          onClick={() => {
                            onSelectPeriod(p.id);
                            setActiveTab('employee-payroll');
                          }}
                        >
                          <i className="bi bi-eye me-1"></i> View Records
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =================================================== */}
        {/* TAB 6: ELECTRONIC PAYSLIPS                          */}
        {/* =================================================== */}
        {activeTab === 'electronic-payslips' && (
          <div className="card-body p-3 p-md-4">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
              <div>
                <h5 className="fw-bold text-dark mb-1">
                  <i className="bi bi-file-earmark-text text-success me-2"></i> Official Electronic Payslip Viewer
                </h5>
                <p className="text-muted small mb-0">
                  Print-ready payslip statement for hospital personnel in active period: <strong>{currentPeriod.name}</strong>
                </p>
              </div>

              <div className="d-flex gap-2">
                <select
                  className="form-select form-select-sm fw-semibold"
                  style={{ minWidth: '240px' }}
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                >
                  {records.map((r) => (
                    <option key={r.id} value={r.employeeId}>
                      {r.employeeId} — {r.employeeName}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="btn btn-success btn-sm text-nowrap"
                  onClick={handlePrintCurrentPayslip}
                >
                  <i className="bi bi-printer me-1"></i> Print Payslip
                </button>
              </div>
            </div>

            {/* Printable Payslip Card */}
            {activePayslipRecord ? (
              <div className="card border shadow-sm mx-auto" style={{ maxWidth: '820px' }}>
                <div className="card-body p-4 p-md-5">
                  {/* Institutional Header */}
                  <div className="text-center pb-3 border-bottom border-2 border-dark mb-4">
                    <div className="text-uppercase text-secondary fw-bold" style={{ fontSize: '0.72rem', letterSpacing: '0.05em' }}>
                      Republic of the Philippines • Department of Health
                    </div>
                    <h4 className="fw-black text-dark text-uppercase mb-1 mt-1">
                      {HOSPITAL_INFO.name}
                    </h4>
                    <p className="text-muted small mb-2">{HOSPITAL_INFO.address}</p>
                    <span className="badge bg-dark text-white px-3 py-1 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                      Official Electronic Payslip — {currentPeriod.name}
                    </span>
                  </div>

                  {/* Employee Details Block */}
                  <div className="bg-light p-3 rounded-3 border mb-4">
                    <div className="row g-2 small">
                      <div className="col-12 col-sm-6 col-md-4">
                        <span className="text-secondary text-uppercase fw-bold d-block" style={{ fontSize: '0.68rem' }}>Employee Name:</span>
                        <strong className="text-dark fs-6">{activePayslipRecord.employeeName}</strong>
                      </div>
                      <div className="col-6 col-sm-6 col-md-4">
                        <span className="text-secondary text-uppercase fw-bold d-block" style={{ fontSize: '0.68rem' }}>Employee ID:</span>
                        <strong className="text-success">{activePayslipRecord.employeeId}</strong>
                      </div>
                      <div className="col-6 col-sm-6 col-md-4">
                        <span className="text-secondary text-uppercase fw-bold d-block" style={{ fontSize: '0.68rem' }}>Department:</span>
                        <span className="text-dark">{activePayslipRecord.department}</span>
                      </div>
                      <div className="col-6 col-sm-6 col-md-4">
                        <span className="text-secondary text-uppercase fw-bold d-block" style={{ fontSize: '0.68rem' }}>Designation / Position:</span>
                        <span className="text-dark">{activePayslipRecord.position}</span>
                      </div>
                      <div className="col-6 col-sm-6 col-md-4">
                        <span className="text-secondary text-uppercase fw-bold d-block" style={{ fontSize: '0.68rem' }}>Employment Status:</span>
                        <span className="text-dark">{activePayslipRecord.employmentStatus}</span>
                      </div>
                      <div className="col-12 col-sm-6 col-md-4">
                        <span className="text-secondary text-uppercase fw-bold d-block" style={{ fontSize: '0.68rem' }}>Disbursement Date:</span>
                        <span className="text-dark fw-semibold">{currentPeriod.payDate}</span>
                      </div>
                    </div>
                  </div>

                  {/* Earnings & Deductions Tables */}
                  <div className="row g-4 mb-4">
                    {/* Earnings */}
                    <div className="col-12 col-md-6">
                      <div className="border rounded-3 overflow-hidden">
                        <div className="bg-light px-3 py-2 fw-bold text-dark border-bottom d-flex justify-content-between small">
                          <span>EARNINGS ITEM</span>
                          <span>AMOUNT (₱)</span>
                        </div>
                        <div className="p-3 small space-y-2">
                          <div className="d-flex justify-content-between py-1 border-bottom border-light">
                            <span>Basic Pay (Semi-Monthly)</span>
                            <span className="fw-semibold">{formatPHP(activePayslipRecord.earnings.basicPay)}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom border-light">
                            <span>Overtime Pay ({activePayslipRecord.earnings.overtimeHours} hrs)</span>
                            <span className="fw-semibold">{formatPHP(activePayslipRecord.earnings.overtimePay)}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom border-light">
                            <span>Holiday Premium</span>
                            <span className="fw-semibold">{formatPHP(activePayslipRecord.earnings.holidayPay)}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom border-light">
                            <span>Night Differential</span>
                            <span className="fw-semibold">{formatPHP(activePayslipRecord.earnings.nightDifferential)}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom border-light">
                            <span>Hazard Pay (RA 7305 PHW)</span>
                            <span className="fw-semibold">{formatPHP(activePayslipRecord.earnings.hazardPay)}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom border-light">
                            <span>Subsistence & Laundry</span>
                            <span className="fw-semibold">{formatPHP(activePayslipRecord.earnings.subsistenceLaundryAllowance)}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1">
                            <span>Other Allowances</span>
                            <span className="fw-semibold">{formatPHP(activePayslipRecord.earnings.otherAllowances)}</span>
                          </div>
                        </div>
                        <div className="bg-light px-3 py-2 fw-bold text-dark border-top d-flex justify-content-between">
                          <span>TOTAL GROSS PAY:</span>
                          <span className="text-success">{formatPHP(activePayslipRecord.grossPay)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Deductions */}
                    <div className="col-12 col-md-6">
                      <div className="border rounded-3 overflow-hidden">
                        <div className="bg-light px-3 py-2 fw-bold text-dark border-bottom d-flex justify-content-between small">
                          <span>DEDUCTIONS ITEM</span>
                          <span>AMOUNT (₱)</span>
                        </div>
                        <div className="p-3 small space-y-2">
                          <div className="d-flex justify-content-between py-1 border-bottom border-light">
                            <span>GSIS / SSS Contribution</span>
                            <span className="fw-semibold text-danger">{formatPHP(activePayslipRecord.deductions.sssGsis)}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom border-light">
                            <span>PhilHealth Premium</span>
                            <span className="fw-semibold text-danger">{formatPHP(activePayslipRecord.deductions.philHealth)}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom border-light">
                            <span>Pag-IBIG / HDMF</span>
                            <span className="fw-semibold text-danger">{formatPHP(activePayslipRecord.deductions.pagIbig)}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom border-light">
                            <span>Withholding Tax (TRAIN)</span>
                            <span className="fw-semibold text-danger">{formatPHP(activePayslipRecord.deductions.withholdingTax)}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom border-light">
                            <span>Absences / Tardiness</span>
                            <span className="fw-semibold text-danger">{formatPHP(activePayslipRecord.deductions.absenceTardyDeduction)}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom border-light">
                            <span>Provident / Mutual Fund</span>
                            <span className="fw-semibold text-danger">{formatPHP(activePayslipRecord.deductions.providentFund)}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1">
                            <span>Other Loans / Deductions</span>
                            <span className="fw-semibold text-danger">{formatPHP(activePayslipRecord.deductions.loansAndOtherDeductions)}</span>
                          </div>
                        </div>
                        <div className="bg-light px-3 py-2 fw-bold text-dark border-top d-flex justify-content-between">
                          <span>TOTAL DEDUCTIONS:</span>
                          <span className="text-danger">-{formatPHP(activePayslipRecord.totalDeductions)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Net Pay Payout Box */}
                  <div className="p-3 bg-success text-white rounded-3 d-flex flex-column flex-sm-row justify-content-between align-items-center mb-4 shadow-sm">
                    <div>
                      <div className="text-white-50 text-uppercase fw-bold" style={{ fontSize: '0.75rem' }}>
                        NET TAKE-HOME PAY:
                      </div>
                      <div className="text-white-50 small italic mt-1">
                        Amount in words: <strong>{numberToWords(activePayslipRecord.netPay)}</strong>
                      </div>
                    </div>
                    <div className="fs-3 fw-bold mt-2 mt-sm-0">
                      {formatPHP(activePayslipRecord.netPay)}
                    </div>
                  </div>

                  {/* Signatures */}
                  <div className="row text-center pt-3 border-top small text-muted">
                    <div className="col-6">
                      <div className="text-uppercase mb-4" style={{ fontSize: '0.7rem' }}>Prepared & Certified Correct:</div>
                      <strong className="text-dark d-block">Adelina C. Ramos, CPA</strong>
                      <span>Supervising HRMO / Payroll Officer</span>
                    </div>
                    <div className="col-6">
                      <div className="text-uppercase mb-4" style={{ fontSize: '0.7rem' }}>Employee Signature:</div>
                      <div className="w-50 mx-auto border-bottom border-secondary mb-1"></div>
                      <strong className="text-dark d-block">{activePayslipRecord.employeeName}</strong>
                      <span>Personnel Acknowledgment</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-file-earmark-x fs-1 d-block mb-2"></i>
                No payslip record available for selected employee.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
