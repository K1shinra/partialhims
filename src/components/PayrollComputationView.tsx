import React, { useState, useEffect } from 'react';
import {
  Employee,
  PayrollPeriod,
  PayrollRecord,
  EarningsBreakdown,
  DeductionsBreakdown,
} from '../types';
import { MOCK_EMPLOYEES } from '../mockData';
import {
  calculateGrossPay,
  calculateTotalDeductions,
  calculateNetPay,
  estimatePhilippineDeductions,
  formatPHP,
} from '../utils/payrollCalculator';

interface PayrollComputationViewProps {
  currentPeriod: PayrollPeriod;
  employees?: Employee[];
  records: PayrollRecord[];
  initialEmployeeId?: string;
  onSaveComputation?: (updatedRecord: PayrollRecord, submitForReview: boolean) => void;
  onViewPayslip: (record: PayrollRecord) => void;
  onNavigateToReview?: () => void;
}

export const PayrollComputationView: React.FC<PayrollComputationViewProps> = ({
  currentPeriod,
  employees = MOCK_EMPLOYEES,
  records,
  initialEmployeeId,
  onSaveComputation,
  onViewPayslip,
  onNavigateToReview,
}) => {
  const [selectedEmpId, setSelectedEmpId] = useState<string>(
    initialEmployeeId || employees[0]?.id || 'EMP-0101'
  );

  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Sync if initialEmployeeId changes from outside
  useEffect(() => {
    if (initialEmployeeId) {
      setSelectedEmpId(initialEmployeeId);
    }
  }, [initialEmployeeId]);

  const selectedEmployee =
    employees.find((e) => e.id === selectedEmpId) || employees[0];

  const existingRecord = records.find(
    (r) => r.employeeId === selectedEmpId && r.periodId === currentPeriod.id
  );

  // Form State: Earnings
  const [earnings, setEarnings] = useState<EarningsBreakdown>({
    basicPay: selectedEmployee ? selectedEmployee.monthlySalary / 2 : 22500,
    overtimeHours: 0,
    overtimePay: 0,
    holidayPay: 0,
    nightDifferential: 0,
    hazardPay: selectedEmployee ? Math.round((selectedEmployee.monthlySalary / 2) * 0.125) : 2500,
    subsistenceLaundryAllowance: 1500,
    otherAllowances: 0,
  });

  // Form State: Deductions
  const [deductions, setDeductions] = useState<DeductionsBreakdown>({
    sssGsis: 1000,
    philHealth: 500,
    pagIbig: 100,
    withholdingTax: 1200,
    absenceTardyDeduction: 0,
    providentFund: 200,
    loansAndOtherDeductions: 0,
  });

  const [notes, setNotes] = useState<string>('');

  // Load record data when selected employee changes
  useEffect(() => {
    if (existingRecord) {
      setEarnings({ ...existingRecord.earnings });
      setDeductions({ ...existingRecord.deductions });
      setNotes(existingRecord.notes || '');
    } else if (selectedEmployee) {
      const semiMonthly = selectedEmployee.monthlySalary / 2;
      const estimatedDeductions = estimatePhilippineDeductions(
        semiMonthly,
        selectedEmployee.monthlySalary
      );
      setEarnings({
        basicPay: semiMonthly,
        overtimeHours: 0,
        overtimePay: 0,
        holidayPay: 0,
        nightDifferential: 0,
        hazardPay: Math.round(semiMonthly * 0.125), // 12.5% semi-monthly for RA 7305 PHW
        subsistenceLaundryAllowance: 1500,
        otherAllowances: 0,
      });
      setDeductions(estimatedDeductions);
      setNotes('');
    }
  }, [selectedEmpId, existingRecord, selectedEmployee]);

  // Derived Calculations
  const calculatedGross = calculateGrossPay(earnings);
  const calculatedTotalDeductions = calculateTotalDeductions(deductions);
  const calculatedNetPay = calculateNetPay(calculatedGross, calculatedTotalDeductions);

  // Auto-calculate Overtime Pay
  const handleOvertimeHoursChange = (hours: number) => {
    const hourly = selectedEmployee?.hourlyRate || (earnings.basicPay / 88);
    const otRate = hourly * 1.25;
    const otAmount = Math.round(hours * otRate * 100) / 100;
    setEarnings((prev) => ({
      ...prev,
      overtimeHours: hours,
      overtimePay: otAmount,
    }));
  };

  // Re-estimate Statutory Philippine Deductions
  const handleAutoEstimateDeductions = () => {
    if (!selectedEmployee) return;
    const est = estimatePhilippineDeductions(
      earnings.basicPay,
      selectedEmployee.monthlySalary
    );
    setDeductions((prev) => ({
      ...prev,
      sssGsis: est.sssGsis,
      philHealth: est.philHealth,
      pagIbig: est.pagIbig,
      withholdingTax: est.withholdingTax,
      providentFund: est.providentFund,
    }));
    setSaveSuccessMsg('Statutory contributions recalculated based on current basic salary.');
    setTimeout(() => setSaveSuccessMsg(null), 4000);
  };

  // Build current record
  const buildCurrentRecord = (status: 'Draft' | 'For Review'): PayrollRecord => {
    return {
      id: existingRecord?.id || `PR-${currentPeriod.id}-${selectedEmployee.id}`,
      periodId: currentPeriod.id,
      employeeId: selectedEmployee.id,
      employeeName: selectedEmployee.name,
      department: selectedEmployee.department,
      position: selectedEmployee.position,
      employmentStatus: selectedEmployee.employmentStatus,
      earnings,
      grossPay: calculatedGross,
      deductions,
      totalDeductions: calculatedTotalDeductions,
      netPay: calculatedNetPay,
      status,
      computedAt: new Date().toLocaleString(),
      computedBy: 'HR Payroll Officer',
      notes,
      hasAnomaly: existingRecord?.hasAnomaly || false,
    };
  };

  const handleSave = (submitForReview: boolean) => {
    const record = buildCurrentRecord(submitForReview ? 'For Review' : 'Draft');
    if (onSaveComputation) {
      onSaveComputation(record, submitForReview);
    }
    setSaveSuccessMsg(
      submitForReview
        ? `Payroll computation for ${selectedEmployee.name} submitted for review.`
        : `Computation for ${selectedEmployee.name} saved as Draft.`
    );
    setTimeout(() => setSaveSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-4">
      {/* Alert / Notification Feedback */}
      {saveSuccessMsg && (
        <div className="alert alert-success alert-dismissible fade show d-flex align-items-center py-2 px-3 mb-3" role="alert">
          <i className="bi bi-check-circle-fill me-2 fs-5"></i>
          <div className="small fw-semibold">{saveSuccessMsg}</div>
          <button type="button" className="btn-close ms-auto py-2" onClick={() => setSaveSuccessMsg(null)}></button>
        </div>
      )}

      {/* 1. Employee Selector & Profile Card */}
      <div className="card border shadow-sm mb-4">
        <div className="card-body p-3 p-md-4">
          <div className="row g-3 align-items-center">
            <div className="col-12 col-md-5">
              <label htmlFor="emp-select" className="form-label fw-bold text-secondary text-uppercase mb-1" style={{ fontSize: '0.72rem' }}>
                <i className="bi bi-person-badge me-1"></i> Select Hospital Employee
              </label>
              <select
                id="emp-select"
                className="form-select form-select-sm fw-semibold"
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.id} — {emp.name} ({emp.department} • {emp.position})
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-7 border-start-md ps-md-4">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                <div>
                  <h5 className="fw-bold text-dark mb-0">{selectedEmployee.name}</h5>
                  <div className="text-muted small">
                    <span className="fw-medium text-dark">{selectedEmployee.position}</span> • {selectedEmployee.department}
                  </div>
                </div>
                <div className="d-flex gap-1">
                  <span className="badge bg-success-subtle text-success border border-success-subtle">
                    {selectedEmployee.employmentStatus}
                  </span>
                  <span className="badge bg-secondary-subtle text-secondary border">
                    ID: {selectedEmployee.id}
                  </span>
                </div>
              </div>

              <div className="row g-2 mt-2 pt-2 border-top text-muted small" style={{ fontSize: '0.78rem' }}>
                <div className="col-6 col-sm-3">
                  Monthly Rate: <strong className="text-dark">{formatPHP(selectedEmployee.monthlySalary)}</strong>
                </div>
                <div className="col-6 col-sm-3">
                  Daily Rate: <strong className="text-dark">{formatPHP(selectedEmployee.dailyRate)}</strong>
                </div>
                <div className="col-6 col-sm-3">
                  Hourly Rate: <strong className="text-dark">{formatPHP(selectedEmployee.hourlyRate)}</strong>
                </div>
                <div className="col-6 col-sm-3">
                  Bank: <strong className="text-dark">{selectedEmployee.bankAccountNumber || 'LBP Active'}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Computation Formula & Live Summary Banner */}
      <div className="card border-0 bg-light rounded-3 mb-4 p-3 border">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-lg-7">
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge bg-success text-white">Transparent Formula</span>
              <span className="text-muted small">Updated Compensation Framework (EO 64, s. 2024 / NBC 601)</span>
            </div>
            <div className="p-2 bg-white rounded border font-monospace small text-secondary">
              <span className="text-success fw-bold">Gross Pay</span> = Basic Pay + Allowances + Overtime + Night Diff + Other
              <br />
              <span className="text-danger fw-bold">Total Deductions</span> = GSIS/SSS + PhilHealth + HDMF + Withholding Tax + Loans
              <br />
              <span className="text-primary fw-bold">Net Take-Home Pay</span> = Gross Pay - Total Deductions
            </div>
          </div>

          <div className="col-12 col-lg-5">
            <div className="row g-2 text-center">
              <div className="col-4">
                <div className="p-2 bg-white rounded border">
                  <div className="text-secondary text-uppercase fw-bold" style={{ fontSize: '0.65rem' }}>Gross Pay</div>
                  <div className="fw-bold text-dark fs-6">{formatPHP(calculatedGross)}</div>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2 bg-white rounded border">
                  <div className="text-secondary text-uppercase fw-bold" style={{ fontSize: '0.65rem' }}>Deductions</div>
                  <div className="fw-bold text-danger fs-6">-{formatPHP(calculatedTotalDeductions)}</div>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2 bg-success text-white rounded shadow-sm">
                  <div className="text-white-50 text-uppercase fw-bold" style={{ fontSize: '0.65rem' }}>Net Pay</div>
                  <div className="fw-bold fs-6">{formatPHP(calculatedNetPay)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Interactive Earnings & Deductions Breakdown Form */}
      <div className="row g-4">
        {/* Earnings Column */}
        <div className="col-12 col-lg-6">
          <div className="card border shadow-sm h-100">
            <div className="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
              <h6 className="fw-bold text-success mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-plus-circle-fill"></i> Earnings Breakdown
              </h6>
              <span className="badge bg-success-subtle text-success border border-success-subtle">
                Gross: {formatPHP(calculatedGross)}
              </span>
            </div>
            <div className="card-body p-3 p-md-4">
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Basic Salary (Semi-Monthly) *
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light">₱</span>
                    <input
                      type="number"
                      className="form-control"
                      value={earnings.basicPay}
                      onChange={(e) =>
                        setEarnings({ ...earnings, basicPay: parseFloat(e.target.value) || 0 })
                      }
                    />
                  </div>
                  <div className="form-text" style={{ fontSize: '0.7rem' }}>
                    Half of monthly base rate under current salary schedule.
                  </div>
                </div>

                <div className="col-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Overtime Hours
                  </label>
                  <div className="input-group input-group-sm">
                    <input
                      type="number"
                      step="0.5"
                      className="form-control"
                      value={earnings.overtimeHours}
                      onChange={(e) => handleOvertimeHoursChange(parseFloat(e.target.value) || 0)}
                    />
                    <span className="input-group-text bg-light">hrs</span>
                  </div>
                </div>

                <div className="col-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Overtime Pay (125% Base)
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light">₱</span>
                    <input
                      type="number"
                      className="form-control"
                      value={earnings.overtimePay}
                      onChange={(e) =>
                        setEarnings({ ...earnings, overtimePay: parseFloat(e.target.value) || 0 })
                      }
                    />
                  </div>
                </div>

                <div className="col-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Hazard Pay (RA 7305 PHW)
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light">₱</span>
                    <input
                      type="number"
                      className="form-control"
                      value={earnings.hazardPay}
                      onChange={(e) =>
                        setEarnings({ ...earnings, hazardPay: parseFloat(e.target.value) || 0 })
                      }
                    />
                  </div>
                </div>

                <div className="col-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Subsistence & Laundry
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light">₱</span>
                    <input
                      type="number"
                      className="form-control"
                      value={earnings.subsistenceLaundryAllowance}
                      onChange={(e) =>
                        setEarnings({
                          ...earnings,
                          subsistenceLaundryAllowance: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="col-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Night Differential
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light">₱</span>
                    <input
                      type="number"
                      className="form-control"
                      value={earnings.nightDifferential}
                      onChange={(e) =>
                        setEarnings({
                          ...earnings,
                          nightDifferential: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="col-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Other Allowances / Bonus
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light">₱</span>
                    <input
                      type="number"
                      className="form-control"
                      value={earnings.otherAllowances}
                      onChange={(e) =>
                        setEarnings({
                          ...earnings,
                          otherAllowances: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Deductions Column */}
        <div className="col-12 col-lg-6">
          <div className="card border shadow-sm h-100">
            <div className="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
              <h6 className="fw-bold text-danger mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-dash-circle-fill"></i> Deductions Breakdown
              </h6>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm py-0 px-2"
                style={{ fontSize: '0.75rem' }}
                onClick={handleAutoEstimateDeductions}
                title="Auto-calculate statutory rates based on basic pay"
              >
                <i className="bi bi-magic me-1"></i> Auto-Estimate
              </button>
            </div>
            <div className="card-body p-3 p-md-4">
              <div className="row g-3">
                <div className="col-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    GSIS / SSS Contribution
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light">₱</span>
                    <input
                      type="number"
                      className="form-control"
                      value={deductions.sssGsis}
                      onChange={(e) =>
                        setDeductions({ ...deductions, sssGsis: parseFloat(e.target.value) || 0 })
                      }
                    />
                  </div>
                </div>

                <div className="col-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    PhilHealth Contribution
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light">₱</span>
                    <input
                      type="number"
                      className="form-control"
                      value={deductions.philHealth}
                      onChange={(e) =>
                        setDeductions({ ...deductions, philHealth: parseFloat(e.target.value) || 0 })
                      }
                    />
                  </div>
                </div>

                <div className="col-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Pag-IBIG / HDMF
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light">₱</span>
                    <input
                      type="number"
                      className="form-control"
                      value={deductions.pagIbig}
                      onChange={(e) =>
                        setDeductions({ ...deductions, pagIbig: parseFloat(e.target.value) || 0 })
                      }
                    />
                  </div>
                </div>

                <div className="col-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Withholding Tax (TRAIN)
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light">₱</span>
                    <input
                      type="number"
                      className="form-control"
                      value={deductions.withholdingTax}
                      onChange={(e) =>
                        setDeductions({
                          ...deductions,
                          withholdingTax: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="col-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Absences / Tardiness
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light">₱</span>
                    <input
                      type="number"
                      className="form-control"
                      value={deductions.absenceTardyDeduction}
                      onChange={(e) =>
                        setDeductions({
                          ...deductions,
                          absenceTardyDeduction: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="col-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Loans & Other Deductions
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light">₱</span>
                    <input
                      type="number"
                      className="form-control"
                      value={deductions.loansAndOtherDeductions}
                      onChange={(e) =>
                        setDeductions({
                          ...deductions,
                          loansAndOtherDeductions: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="col-12">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Computation Notes / Audit Memo
                  </label>
                  <textarea
                    rows={2}
                    className="form-control form-control-sm"
                    placeholder="Add optional notes, OT approval reference, or deduction adjustments..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  ></textarea>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Action Controls Footer */}
      <div className="card border shadow-sm mt-4">
        <div className="card-body p-3 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3">
          <div className="text-muted small">
            Calculation Target: <strong>{selectedEmployee.name}</strong> • Period: <strong>{currentPeriod.name}</strong>
          </div>

          <div className="d-flex flex-wrap gap-2 w-100 w-sm-auto justify-content-end">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => onViewPayslip(buildCurrentRecord('Draft'))}
            >
              <i className="bi bi-file-earmark-text me-1"></i> Preview Payslip
            </button>

            <button
              type="button"
              className="btn btn-outline-success btn-sm"
              onClick={() => handleSave(false)}
            >
              <i className="bi bi-save me-1"></i> Save Draft
            </button>

            <button
              type="button"
              className="btn btn-success btn-sm fw-semibold"
              onClick={() => handleSave(true)}
            >
              <i className="bi bi-send me-1"></i> Submit for Review
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
