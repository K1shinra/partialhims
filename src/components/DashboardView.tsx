import React from 'react';
import { AuthUser, PayrollPeriod, PayrollRecord, AnomalyRecord } from '../types';
import { MOCK_CLAIMS, MOCK_HMO_PLANS, MOCK_EMPLOYEES } from '../mockData';

interface DashboardViewProps {
  currentUser: AuthUser | null;
  currentPeriod: PayrollPeriod;
  records: PayrollRecord[];
  anomalies: AnomalyRecord[];
  onNavigate: (view: any) => void;
  onViewPayslip: (record: PayrollRecord) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  currentPeriod,
  records,
  anomalies,
  onNavigate,
  onViewPayslip,
}) => {
  // Financial summaries
  const totalGross = records.reduce((sum, r) => sum + r.grossPay, 0);
  const totalDeductions = records.reduce((sum, r) => sum + r.totalDeductions, 0);
  const totalNet = records.reduce((sum, r) => sum + r.netPay, 0);
  const totalEmployees = MOCK_EMPLOYEES.length;
  const pendingClaims = MOCK_CLAIMS.filter((c) => c.status === 'Submitted' || c.status === 'Auditing Review').length;
  const activeBenefits = MOCK_HMO_PLANS.length;
  const pendingAnomalies = anomalies.filter((a) => a.reviewStatus !== 'Resolved').length;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      maximumFractionDigits: 2,
    }).format(val);
  };

  return (
    <div className="container-fluid p-4">
      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">
              <i className="bi bi-hospital me-1"></i> DJNRMHS Tala
            </span>
            <span className="text-secondary small">• Cut-off: {currentPeriod.name}</span>
          </div>
          <h2 className="h4 fw-bold mb-0 text-dark">
            Hospital Payroll & Benefits Overview
          </h2>
          <p className="text-muted small mb-0">
            Welcome back, <strong className="text-dark">{currentUser?.name}</strong> ({currentUser?.role})
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => onNavigate('payroll')}
          >
            <i className="bi bi-calculator me-1"></i> Open Payroll
          </button>
          <button
            type="button"
            className="btn btn-success btn-sm"
            onClick={() => onNavigate('anomalies')}
          >
            <i className="bi bi-robot me-1"></i> Run AI Check
          </button>
        </div>
      </div>

      {/* 8 Primary Summary Cards (Specified by User) */}
      <div className="row g-3 mb-4">
        {/* 1. Total Employees */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card h-100 border-0 shadow-sm rounded-3">
            <div className="card-body p-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold">Total Employees</span>
                <div className="rounded-circle bg-primary-subtle text-primary p-2 d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px' }}>
                  <i className="bi bi-people-fill"></i>
                </div>
              </div>
              <h3 className="h4 fw-bold text-dark mb-1">{totalEmployees}</h3>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                <span className="text-success fw-semibold"><i className="bi bi-check-circle me-1"></i>Active Plantilla</span> in DOH System
              </div>
            </div>
          </div>
        </div>

        {/* 2. Current Payroll Status */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card h-100 border-0 shadow-sm rounded-3">
            <div className="card-body p-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold">Current Payroll</span>
                <div className="rounded-circle bg-success-subtle text-success p-2 d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px' }}>
                  <i className="bi bi-calendar2-check-fill"></i>
                </div>
              </div>
              <h3 className="h5 fw-bold text-dark mb-1 text-truncate">{currentPeriod.name}</h3>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                <span className="badge bg-warning text-dark me-1">{currentPeriod.status}</span> Pay Date: {currentPeriod.payDate}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Gross Pay */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card h-100 border-0 shadow-sm rounded-3">
            <div className="card-body p-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold">Gross Pay</span>
                <div className="rounded-circle bg-info-subtle text-info p-2 d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px' }}>
                  <i className="bi bi-cash-stack"></i>
                </div>
              </div>
              <h3 className="h4 fw-bold text-dark mb-1">{formatCurrency(totalGross)}</h3>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                Basic + Magna Carta RA 7305 Hazard
              </div>
            </div>
          </div>
        </div>

        {/* 4. Total Deductions */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card h-100 border-0 shadow-sm rounded-3">
            <div className="card-body p-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold">Total Deductions</span>
                <div className="rounded-circle bg-danger-subtle text-danger p-2 d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px' }}>
                  <i className="bi bi-dash-circle-fill"></i>
                </div>
              </div>
              <h3 className="h4 fw-bold text-dark mb-1">{formatCurrency(totalDeductions)}</h3>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                GSIS, PhilHealth, HDMF & BIR Tax
              </div>
            </div>
          </div>
        </div>

        {/* 5. Net Pay */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card h-100 border-0 shadow-sm rounded-3 border-start border-success border-4">
            <div className="card-body p-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold">Net Disbursement</span>
                <div className="rounded-circle bg-success text-white p-2 d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px' }}>
                  <i className="bi bi-bank2"></i>
                </div>
              </div>
              <h3 className="h4 fw-bold text-success mb-1">{formatCurrency(totalNet)}</h3>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                Via Land Bank (LBP) Direct Credit
              </div>
            </div>
          </div>
        </div>

        {/* 6. Pending Claims */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card h-100 border-0 shadow-sm rounded-3">
            <div className="card-body p-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold">Pending Claims</span>
                <div className="rounded-circle bg-warning-subtle text-warning p-2 d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px' }}>
                  <i className="bi bi-receipt"></i>
                </div>
              </div>
              <h3 className="h4 fw-bold text-dark mb-1">{pendingClaims}</h3>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                Staff reimbursement vouchers for audit
              </div>
            </div>
          </div>
        </div>

        {/* 7. Active Benefits */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card h-100 border-0 shadow-sm rounded-3">
            <div className="card-body p-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold">Active Benefits</span>
                <div className="rounded-circle bg-secondary-subtle text-secondary p-2 d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px' }}>
                  <i className="bi bi-heart-pulse-fill"></i>
                </div>
              </div>
              <h3 className="h4 fw-bold text-dark mb-1">{activeBenefits} Plans</h3>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                HMO tiers & dependents coverage
              </div>
            </div>
          </div>
        </div>

        {/* 8. Payroll Anomalies */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className={`card h-100 border-0 shadow-sm rounded-3 ${pendingAnomalies > 0 ? 'border-start border-danger border-4' : ''}`}>
            <div className="card-body p-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold">Payroll Anomalies</span>
                <div className={`rounded-circle ${pendingAnomalies > 0 ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'} p-2 d-flex align-items-center justify-content-center`} style={{ width: '36px', height: '36px' }}>
                  <i className="bi bi-robot"></i>
                </div>
              </div>
              <h3 className={`h4 fw-bold mb-1 ${pendingAnomalies > 0 ? 'text-danger' : 'text-success'}`}>
                {pendingAnomalies} {pendingAnomalies === 1 ? 'Finding' : 'Findings'}
              </h3>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                {pendingAnomalies > 0 ? 'Requires HR attention & review' : 'No critical discrepancy found'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row: Payroll Summary & AI Anomaly Summary */}
      <div className="row g-4 mb-4">
        {/* Simple Payroll Summary */}
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm rounded-3 h-100">
            <div className="card-header bg-white border-bottom py-3 d-flex align-items-center justify-content-between">
              <h5 className="h6 fw-bold mb-0 text-dark">
                <i className="bi bi-calculator me-2 text-success"></i> Recent Payroll Records
              </h5>
              <button
                type="button"
                className="btn btn-sm btn-link text-decoration-none text-success p-0"
                onClick={() => onNavigate('payroll')}
              >
                View All Records <i className="bi bi-arrow-right"></i>
              </button>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.85rem' }}>
                  <thead className="table-light text-secondary text-uppercase" style={{ fontSize: '0.72rem' }}>
                    <tr>
                      <th className="ps-3">Employee</th>
                      <th>Department</th>
                      <th>Gross Pay</th>
                      <th>Net Pay</th>
                      <th>Status</th>
                      <th className="text-end pe-3">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.slice(0, 5).map((rec) => (
                      <tr key={rec.id}>
                        <td className="ps-3">
                          <div className="fw-semibold text-dark">{rec.employeeName}</div>
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>{rec.employeeId} • {rec.position}</div>
                        </td>
                        <td>
                          <span className="badge bg-light text-dark border">
                            {rec.department}
                          </span>
                        </td>
                        <td className="fw-semibold text-dark">
                          {formatCurrency(rec.grossPay)}
                        </td>
                        <td className="fw-bold text-success">
                          {formatCurrency(rec.netPay)}
                        </td>
                        <td>
                          <span className={`badge ${rec.hasAnomaly ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'}`}>
                            {rec.hasAnomaly ? 'Anomaly Flagged' : rec.status}
                          </span>
                        </td>
                        <td className="text-end pe-3">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary py-0 px-2"
                            style={{ fontSize: '0.75rem' }}
                            onClick={() => onViewPayslip(rec)}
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
        </div>

        {/* Simple AI Anomaly Summary */}
        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm rounded-3 h-100">
            <div className="card-header bg-white border-bottom py-3 d-flex align-items-center justify-content-between">
              <h5 className="h6 fw-bold mb-0 text-dark">
                <i className="bi bi-robot me-2 text-danger"></i> AI Anomaly Findings
              </h5>
              <button
                type="button"
                className="btn btn-sm btn-link text-decoration-none text-danger p-0"
                onClick={() => onNavigate('anomalies')}
              >
                Inspect All ({anomalies.length}) <i className="bi bi-arrow-right"></i>
              </button>
            </div>
            <div className="card-body p-3">
              {anomalies.length === 0 ? (
                <div className="text-center py-4 text-muted">
                  <i className="bi bi-shield-check fs-1 text-success mb-2 d-block"></i>
                  <p className="mb-0 small">No anomalies detected in current batch.</p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {anomalies.slice(0, 3).map((anom) => (
                    <div
                      key={anom.id}
                      className="p-2 rounded-2 border border-danger-subtle bg-danger-subtle bg-opacity-25 d-flex align-items-start gap-2"
                    >
                      <div className="p-1 rounded bg-danger text-white mt-0.5 flex-shrink-0" style={{ fontSize: '0.75rem' }}>
                        <i className="bi bi-exclamation-triangle"></i>
                      </div>
                      <div className="flex-grow-1 overflow-hidden">
                        <div className="d-flex align-items-center justify-content-between">
                          <span className="fw-bold text-dark text-truncate" style={{ fontSize: '0.8rem' }}>
                            {anom.employeeName}
                          </span>
                          <span className={`badge ${anom.severity === 'High' ? 'bg-danger' : anom.severity === 'Medium' ? 'bg-warning text-dark' : 'bg-info text-dark'}`} style={{ fontSize: '0.65rem' }}>
                            {anom.severity}
                          </span>
                        </div>
                        <p className="text-muted mb-1 text-truncate" style={{ fontSize: '0.72rem' }}>
                          {anom.anomalyType}: {anom.description}
                        </p>
                        <div className="text-secondary small fw-medium" style={{ fontSize: '0.7rem' }}>
                          <i className="bi bi-stars text-danger me-1"></i>
                          {anom.aiRecommendation}
                        </div>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm w-100 mt-2"
                    onClick={() => onNavigate('anomalies')}
                  >
                    <i className="bi bi-shield-exclamation me-1"></i> Resolve Findings in AI Module
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
