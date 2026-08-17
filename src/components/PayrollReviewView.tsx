import React, { useState } from 'react';
import {
  PayrollPeriod,
  PayrollRecord,
  ReviewChecklist,
} from '../types';
import { formatPHP } from '../utils/payrollCalculator';

interface PayrollReviewViewProps {
  currentPeriod: PayrollPeriod;
  records: PayrollRecord[];
  onApprovePayroll: () => void;
  onReturnForCorrection: () => void;
  onViewRecord?: (record: PayrollRecord) => void;
  onViewPayslip: (record: PayrollRecord) => void;
  onNavigateToAnomalies?: () => void;
  onAddToast?: (toast: any) => void;
}

export const PayrollReviewView: React.FC<PayrollReviewViewProps> = ({
  currentPeriod,
  records,
  onApprovePayroll,
  onReturnForCorrection,
  onViewPayslip,
}) => {
  // Verification Checklist State
  const [checklist, setChecklist] = useState<ReviewChecklist>({
    dataValidated: true,
    recordsVerified: true,
    calculationsReviewed: true,
    deductionsReviewed: true,
    anomaliesReviewed: false,
  });

  const toggleCheck = (key: keyof ReviewChecklist) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Metrics
  const totalEmployees = records.length;
  const totalGross = records.reduce((acc, r) => acc + r.grossPay, 0);
  const totalDeductions = records.reduce((acc, r) => acc + r.totalDeductions, 0);
  const totalNet = records.reduce((acc, r) => acc + r.netPay, 0);
  const approvedCount = records.filter((r) => r.status === 'Approved').length;
  const forReviewCount = records.filter((r) => r.status === 'For Review').length;

  return (
    <div className="space-y-4">
      {/* 1. Header & Summary Banner */}
      <div className="card border shadow-sm mb-4">
        <div className="card-body p-4">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">
                  Official Review & Authorization
                </span>
                <span className="text-muted small">
                  Dr. Jose N. Rodriguez Memorial Hospital and Sanitarium
                </span>
              </div>
              <h4 className="fw-bold text-dark mb-1">
                Payroll Review — {currentPeriod.name}
              </h4>
              <p className="text-muted small mb-0">
                Supervising Administrative Officer & Financial Management Division Final Validation
              </p>
            </div>

            {/* Action Buttons */}
            <div className="d-flex flex-wrap gap-2">
              <button
                id="btn-return-correction"
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={onReturnForCorrection}
              >
                <i className="bi bi-arrow-counterclockwise me-1"></i> Return for Correction
              </button>

              <button
                id="btn-approve-payroll"
                type="button"
                className="btn btn-success btn-sm fw-semibold shadow-sm"
                onClick={onApprovePayroll}
                disabled={currentPeriod.status === 'Approved'}
              >
                <i className="bi bi-check2-circle me-1"></i>
                {currentPeriod.status === 'Approved' ? 'Payroll Already Approved' : 'Approve Payroll'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Review Financial Metrics Grid */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="card border shadow-sm h-100 p-3">
            <div className="text-secondary text-uppercase fw-bold" style={{ fontSize: '0.68rem' }}>
              Total Employees
            </div>
            <div className="fs-5 fw-bold text-dark mt-1">{totalEmployees} Staff</div>
            <div className="text-muted small" style={{ fontSize: '0.72rem' }}>
              {approvedCount} Approved • {forReviewCount} In Review
            </div>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="card border shadow-sm h-100 p-3">
            <div className="text-secondary text-uppercase fw-bold" style={{ fontSize: '0.68rem' }}>
              Batch Gross Total
            </div>
            <div className="fs-5 fw-bold text-dark mt-1">{formatPHP(totalGross)}</div>
            <div className="text-muted small" style={{ fontSize: '0.72rem' }}>
              Includes Base & Allowances
            </div>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="card border shadow-sm h-100 p-3">
            <div className="text-secondary text-uppercase fw-bold" style={{ fontSize: '0.68rem' }}>
              Total Deductions
            </div>
            <div className="fs-5 fw-bold text-danger mt-1">-{formatPHP(totalDeductions)}</div>
            <div className="text-muted small" style={{ fontSize: '0.72rem' }}>
              Statutory + Withholding + Loans
            </div>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="card border-0 bg-success text-white shadow-sm h-100 p-3">
            <div className="text-white-50 text-uppercase fw-bold" style={{ fontSize: '0.68rem' }}>
              Net Payout Disbursement
            </div>
            <div className="fs-5 fw-bold text-white mt-1">{formatPHP(totalNet)}</div>
            <div className="text-white-50 small" style={{ fontSize: '0.72rem' }}>
              Land Bank of the Philippines
            </div>
          </div>
        </div>
      </div>

      {/* 3. AI Anomaly Sentinel Integration Point Placeholder */}
      <div className="card border bg-light rounded-3 mb-4 p-3 border-start border-4 border-start-info">
        <div className="d-flex align-items-start gap-3">
          <div className="d-flex align-items-center justify-content-center rounded-circle bg-info bg-opacity-25 text-info p-2 flex-shrink-0">
            <i className="bi bi-robot fs-5"></i>
          </div>
          <div>
            <div className="d-flex align-items-center gap-2">
              <h6 className="fw-bold text-dark mb-0">AI Payroll Anomaly Sentinel Integration Point</h6>
              <span className="badge bg-info-subtle text-info-emphasis border border-info-subtle">
                Step 2 Workflow Architecture
              </span>
            </div>
            <p className="text-muted small mb-0 mt-1">
              In accordance with system specifications, automated heuristic discrepancy scanning will execute between <strong>Computation</strong> and <strong>Final Review</strong> during the AI Module rollout. The data pipeline is primed for anomaly verification hooks.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Verification Checklist & Compliance */}
      <div className="card border shadow-sm mb-4">
        <div className="card-header bg-white py-3 border-bottom">
          <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i className="bi bi-card-checklist text-success"></i> Audit & Pre-Approval Checklist
          </h6>
        </div>
        <div className="card-body p-3 p-md-4">
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <div className="form-check p-2 rounded hover-bg-light border mb-2">
                <input
                  className="form-check-input ms-0 me-2"
                  type="checkbox"
                  id="check-data"
                  checked={checklist.dataValidated}
                  onChange={() => toggleCheck('dataValidated')}
                />
                <label className="form-check-label small fw-semibold text-dark" htmlFor="check-data">
                  Attendance & Overtime Records Verified (DTR Synced)
                </label>
              </div>
              <div className="form-check p-2 rounded hover-bg-light border mb-2">
                <input
                  className="form-check-input ms-0 me-2"
                  type="checkbox"
                  id="check-magna"
                  checked={checklist.recordsVerified}
                  onChange={() => toggleCheck('recordsVerified')}
                />
                <label className="form-check-label small fw-semibold text-dark" htmlFor="check-magna">
                  RA 7305 Magna Carta Hazard Pay Rates Validated
                </label>
              </div>
            </div>

            <div className="col-12 col-md-6">
              <div className="form-check p-2 rounded hover-bg-light border mb-2">
                <input
                  className="form-check-input ms-0 me-2"
                  type="checkbox"
                  id="check-statutory"
                  checked={checklist.calculationsReviewed}
                  onChange={() => toggleCheck('calculationsReviewed')}
                />
                <label className="form-check-label small fw-semibold text-dark" htmlFor="check-statutory">
                  GSIS, PhilHealth, HDMF & BIR Withholding Tax Caps Applied
                </label>
              </div>
              <div className="form-check p-2 rounded hover-bg-light border mb-2">
                <input
                  className="form-check-input ms-0 me-2"
                  type="checkbox"
                  id="check-bank"
                  checked={checklist.deductionsReviewed}
                  onChange={() => toggleCheck('deductionsReviewed')}
                />
                <label className="form-check-label small fw-semibold text-dark" htmlFor="check-bank">
                  Land Bank of the Philippines (LBP) Account Numbers Validated
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Employee Payroll Review Table */}
      <div className="card border shadow-sm">
        <div className="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
          <h6 className="fw-bold text-dark mb-0">
            Batch Verification Table ({records.length} Employees)
          </h6>
          <span className="badge bg-secondary-subtle text-secondary border">
            Cut-off: {currentPeriod.name}
          </span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.85rem' }}>
            <thead className="table-light text-secondary text-uppercase" style={{ fontSize: '0.72rem' }}>
              <tr>
                <th className="ps-3">Employee</th>
                <th>Department</th>
                <th>Basic Pay</th>
                <th>Allowances & OT</th>
                <th>Gross Pay</th>
                <th>Deductions</th>
                <th>Net Payout</th>
                <th>Status</th>
                <th className="text-end pe-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {records.map((rec) => (
                <tr key={rec.id}>
                  <td className="ps-3">
                    <div className="fw-semibold text-dark">{rec.employeeName}</div>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>{rec.employeeId} • {rec.position}</div>
                  </td>
                  <td>
                    <span className="badge bg-light text-dark border">{rec.department}</span>
                  </td>
                  <td>{formatPHP(rec.earnings.basicPay)}</td>
                  <td className="text-success">+{formatPHP(rec.grossPay - rec.earnings.basicPay)}</td>
                  <td className="fw-semibold text-dark">{formatPHP(rec.grossPay)}</td>
                  <td className="text-danger">-{formatPHP(rec.totalDeductions)}</td>
                  <td className="fw-bold text-success">{formatPHP(rec.netPay)}</td>
                  <td>
                    <span className="badge bg-success-subtle text-success border border-success-subtle">
                      {rec.status}
                    </span>
                  </td>
                  <td className="text-end pe-3">
                    <button
                      type="button"
                      className="btn btn-outline-success btn-sm py-1 px-2"
                      onClick={() => onViewPayslip(rec)}
                      title="View & Verify Payslip"
                    >
                      <i className="bi bi-file-earmark-text me-1"></i> Payslip
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
