import React, { useState } from 'react';
import { AuthUser, PayrollPeriod, PayrollRecord } from '../types';
import { MOCK_EMPLOYEES, MOCK_CLAIMS, MOCK_HMO_PLANS } from '../mockData';

interface AnalyticsModuleViewProps {
  currentUser: AuthUser | null;
  currentPeriod: PayrollPeriod;
  records: PayrollRecord[];
}

export const AnalyticsModuleView: React.FC<AnalyticsModuleViewProps> = ({
  currentUser,
  currentPeriod,
  records,
}) => {
  const [activeTab, setActiveTab] = useState<'payroll-analytics' | 'compensation-analytics' | 'claims-analytics' | 'benefits-analytics'>('payroll-analytics');

  const totalGross = records.reduce((sum, r) => sum + r.grossPay, 0);
  const totalNet = records.reduce((sum, r) => sum + r.netPay, 0);
  const totalHazard = records.reduce((sum, r) => sum + r.earnings.hazardPay, 0);
  const totalGsis = records.reduce((sum, r) => sum + r.deductions.sssGsis, 0);
  const totalPhilHealth = records.reduce((sum, r) => sum + r.deductions.philHealth, 0);
  const totalPagIbig = records.reduce((sum, r) => sum + r.deductions.pagIbig, 0);
  const totalTax = records.reduce((sum, r) => sum + r.deductions.withholdingTax, 0);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      maximumFractionDigits: 2,
    }).format(val);
  };

  return (
    <div className="container-fluid p-4">
      {/* Module Title Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">
            <i className="bi bi-pie-chart text-success me-2"></i> HR & Payroll Analytics
          </h2>
          <p className="text-muted small mb-0">
            Personnel Services (PS) Financial Reports, Compensation Trends, Claims Volume & Benefit Metrics
          </p>
        </div>
      </div>

      {/* Bootstrap 5.3 Nav Tabs */}
      <div className="card border-0 shadow-sm rounded-3 mb-4">
        <div className="card-header bg-white border-bottom p-2">
          <ul className="nav nav-pills card-header-pills gap-1" style={{ fontSize: '0.85rem' }}>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'payroll-analytics' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('payroll-analytics')}
              >
                <i className="bi bi-cash-stack me-1"></i> Payroll Analytics
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'compensation-analytics' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('compensation-analytics')}
              >
                <i className="bi bi-bar-chart me-1"></i> Compensation Analytics
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'claims-analytics' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('claims-analytics')}
              >
                <i className="bi bi-receipt me-1"></i> Claims Analytics
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'benefits-analytics' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('benefits-analytics')}
              >
                <i className="bi bi-heart-pulse me-1"></i> Benefits Analytics
              </button>
            </li>
          </ul>
        </div>

        {/* Tab 1: Payroll Analytics */}
        {activeTab === 'payroll-analytics' && (
          <div className="card-body p-4">
            <h5 className="h6 fw-bold mb-3">Statutory Deductions & Payroll Outflow Breakdown</h5>
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-3">
                <div className="card border-0 bg-light p-3 rounded-3">
                  <span className="text-muted small">GSIS Remittance (9%)</span>
                  <h4 className="h5 fw-bold text-dark mb-0 mt-1">{formatCurrency(totalGsis)}</h4>
                </div>
              </div>
              <div className="col-12 col-md-3">
                <div className="card border-0 bg-light p-3 rounded-3">
                  <span className="text-muted small">PhilHealth Premium (5%)</span>
                  <h4 className="h5 fw-bold text-dark mb-0 mt-1">{formatCurrency(totalPhilHealth)}</h4>
                </div>
              </div>
              <div className="col-12 col-md-3">
                <div className="card border-0 bg-light p-3 rounded-3">
                  <span className="text-muted small">Pag-IBIG / HDMF</span>
                  <h4 className="h5 fw-bold text-dark mb-0 mt-1">{formatCurrency(totalPagIbig)}</h4>
                </div>
              </div>
              <div className="col-12 col-md-3">
                <div className="card border-0 bg-light p-3 rounded-3">
                  <span className="text-muted small">BIR Withholding Tax</span>
                  <h4 className="h5 fw-bold text-dark mb-0 mt-1">{formatCurrency(totalTax)}</h4>
                </div>
              </div>
            </div>

            <div className="card border p-3">
              <h6 className="fw-bold text-dark mb-2">Hospital Magna Carta RA 7305 Allocation</h6>
              <div className="progress mb-2" style={{ height: '14px' }}>
                <div className="progress-bar bg-success" role="progressbar" style={{ width: '65%' }}>Basic Pay (65%)</div>
                <div className="progress-bar bg-warning text-dark" role="progressbar" style={{ width: '25%' }}>Hazard (25%)</div>
                <div className="progress-bar bg-info text-dark" role="progressbar" style={{ width: '10%' }}>Allowances (10%)</div>
              </div>
              <span className="text-muted small">Total Magna Carta Hazard Disbursed in Current Period: <strong>{formatCurrency(totalHazard)}</strong></span>
            </div>
          </div>
        )}

        {/* Tab 2: Compensation Analytics */}
        {activeTab === 'compensation-analytics' && (
          <div className="card-body p-4">
            <h5 className="h6 fw-bold mb-3">Salary Grade & Departmental Cost Distribution</h5>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <div className="border rounded-3 p-3 bg-light">
                  <h6 className="fw-bold mb-2 small text-uppercase text-secondary">Personnel Count by Department</h6>
                  <div className="d-flex justify-content-between py-1 border-bottom small">
                    <span>Medical Services (Specialists/MO)</span>
                    <strong className="text-dark">18 Doctors</strong>
                  </div>
                  <div className="d-flex justify-content-between py-1 border-bottom small">
                    <span>Nursing Division</span>
                    <strong className="text-dark">45 Nurses</strong>
                  </div>
                  <div className="d-flex justify-content-between py-1 border-bottom small">
                    <span>Pharmacy & Laboratory</span>
                    <strong className="text-dark">14 MedTechs/RPh</strong>
                  </div>
                  <div className="d-flex justify-content-between py-1 small">
                    <span>Administrative & Finance</span>
                    <strong className="text-dark">12 Staff</strong>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="border rounded-3 p-3 bg-light">
                  <h6 className="fw-bold mb-2 small text-uppercase text-secondary">Average Basic Pay per Division</h6>
                  <div className="d-flex justify-content-between py-1 border-bottom small">
                    <span>Medical Services (SG 21-24)</span>
                    <strong className="text-success">₱72,500.00 / mo</strong>
                  </div>
                  <div className="d-flex justify-content-between py-1 border-bottom small">
                    <span>Nursing Division (SG 15-19)</span>
                    <strong className="text-success">₱38,400.00 / mo</strong>
                  </div>
                  <div className="d-flex justify-content-between py-1 small">
                    <span>Allied & Support (SG 11-14)</span>
                    <strong className="text-success">₱29,100.00 / mo</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Claims Analytics */}
        {activeTab === 'claims-analytics' && (
          <div className="card-body p-4">
            <h5 className="h6 fw-bold mb-3">Reimbursement Claims Volume & Category Share</h5>
            <div className="row g-3">
              <div className="col-12 col-md-4">
                <div className="p-3 border rounded-3 text-center">
                  <div className="text-muted small">Total Claims Logged</div>
                  <h3 className="h4 fw-bold text-dark mt-1">{MOCK_CLAIMS.length} Claims</h3>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="p-3 border rounded-3 text-center">
                  <div className="text-muted small">Approved Disbursement</div>
                  <h3 className="h4 fw-bold text-success mt-1">
                    {formatCurrency(MOCK_CLAIMS.filter((c) => c.status === 'Approved for Disbursement').reduce((s, c) => s + c.amount, 0))}
                  </h3>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="p-3 border rounded-3 text-center">
                  <div className="text-muted small">Average Audit Turnaround</div>
                  <h3 className="h4 fw-bold text-primary mt-1">1.8 Work Days</h3>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Benefits Analytics */}
        {activeTab === 'benefits-analytics' && (
          <div className="card-body p-4">
            <h5 className="h6 fw-bold mb-3">HMO Plan Coverage & Annual Health Exam (APE) Compliance</h5>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <div className="card border p-3">
                  <h6 className="fw-bold mb-2 small text-uppercase text-secondary">Annual Physical Exam (APE) Progress</h6>
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Completed Health Exams:</span>
                    <strong>78% of Hospital Staff</strong>
                  </div>
                  <div className="progress mb-2" style={{ height: '10px' }}>
                    <div className="progress-bar bg-success" role="progressbar" style={{ width: '78%' }}></div>
                  </div>
                  <span className="text-muted small">Mandatory under DOH Health & Wellness Directive.</span>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="card border p-3">
                  <h6 className="fw-bold mb-2 small text-uppercase text-secondary">Dependent HMO Coverage Ratio</h6>
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Enrolled Dependents:</span>
                    <strong>1.4 Dependents / Employee</strong>
                  </div>
                  <span className="text-muted small">Spouse and minor children under Maxicare Comprehensive.</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
