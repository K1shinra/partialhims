import React from 'react';
import { PayrollPeriod, PayrollStatus } from '../types';
import { formatPHP } from '../utils/payrollCalculator';

interface PeriodManagementViewProps {
  periods: PayrollPeriod[];
  currentPeriod: PayrollPeriod;
  onSelectPeriod: (periodId: string) => void;
  onCreatePeriod: () => void;
  onNavigateToReview?: () => void;
}

export const PeriodManagementView: React.FC<PeriodManagementViewProps> = ({
  periods,
  currentPeriod,
  onSelectPeriod,
  onCreatePeriod,
  onNavigateToReview,
}) => {
  const getStatusBadge = (status: PayrollStatus) => {
    switch (status) {
      case 'Approved':
      case 'Completed':
        return <span className="badge bg-success-subtle text-success border border-success-subtle">Approved</span>;
      case 'For Review':
        return <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">For Review</span>;
      case 'Processing':
        return <span className="badge bg-info-subtle text-info-emphasis border border-info-subtle">Processing</span>;
      case 'Draft':
        return <span className="badge bg-secondary-subtle text-secondary border">Draft</span>;
      case 'Rejected':
        return <span className="badge bg-danger-subtle text-danger border border-danger-subtle">Returned</span>;
      default:
        return <span className="badge bg-light text-dark border">{status}</span>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Quick Action */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h5 className="fw-bold text-dark mb-1">
            <i className="bi bi-calendar-check text-success me-2"></i> Payroll Cut-off Period Management
          </h5>
          <p className="text-muted small mb-0">
            Standard Semi-Monthly (1st–15th & 16th–End of Month) & Special Hospital Disbursement Schedules
          </p>
        </div>

        <button
          id="btn-create-period"
          type="button"
          className="btn btn-success btn-sm"
          onClick={onCreatePeriod}
        >
          <i className="bi bi-plus-circle me-1"></i> New Cut-off Period
        </button>
      </div>

      {/* Active Period Highlight Card */}
      <div className="card border-success border-2 shadow-sm mb-4 bg-success-subtle bg-opacity-25">
        <div className="card-body p-3 p-md-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="badge bg-success text-white">Active Operational Period</span>
                <span className="text-muted small">ID: {currentPeriod.id}</span>
              </div>
              <h4 className="fw-bold text-dark mb-1">{currentPeriod.name}</h4>
              <div className="text-muted small">
                Coverage: <strong>{currentPeriod.startDate}</strong> to <strong>{currentPeriod.endDate}</strong> • Payout Date: <strong>{currentPeriod.payDate}</strong>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <div className="text-end me-2 d-none d-sm-block">
                <div className="text-muted small" style={{ fontSize: '0.72rem' }}>Total Batch Payout</div>
                <div className="fw-bold text-success fs-5">{formatPHP(currentPeriod.totalNetPay)}</div>
              </div>
              {getStatusBadge(currentPeriod.status)}
            </div>
          </div>
        </div>
      </div>

      {/* Payroll Periods Table */}
      <div className="card border shadow-sm">
        <div className="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
          <h6 className="fw-bold text-dark mb-0">All Payroll Periods</h6>
          <span className="text-muted small">{periods.length} Registered Cycles</span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.85rem' }}>
            <thead className="table-light text-secondary text-uppercase" style={{ fontSize: '0.72rem' }}>
              <tr>
                <th className="ps-3">Period Name</th>
                <th>Coverage Start</th>
                <th>Coverage End</th>
                <th>Target Pay Date</th>
                <th>Employees</th>
                <th>Gross Payroll</th>
                <th>Net Disbursement</th>
                <th>Status</th>
                <th className="text-end pe-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {periods.map((period) => {
                const isActive = period.id === currentPeriod.id;
                return (
                  <tr key={period.id} className={isActive ? 'table-success-subtle bg-success bg-opacity-10' : ''}>
                    <td className="ps-3">
                      <div className="fw-bold text-dark">{period.name}</div>
                      <div className="text-muted" style={{ fontSize: '0.72rem' }}>{period.id}</div>
                    </td>
                    <td>{period.startDate}</td>
                    <td>{period.endDate}</td>
                    <td>
                      <span className="text-dark fw-semibold">{period.payDate}</span>
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border">{period.totalEmployees} Staff</span>
                    </td>
                    <td className="fw-semibold text-dark">{formatPHP(period.totalGrossPay)}</td>
                    <td className="fw-bold text-success">{formatPHP(period.totalNetPay)}</td>
                    <td>{getStatusBadge(period.status)}</td>
                    <td className="text-end pe-3">
                      {isActive ? (
                        <span className="badge bg-success text-white px-2 py-1">Active</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-outline-success btn-sm py-1 px-2"
                          onClick={() => onSelectPeriod(period.id)}
                        >
                          <i className="bi bi-check2 me-1"></i> Switch Period
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
