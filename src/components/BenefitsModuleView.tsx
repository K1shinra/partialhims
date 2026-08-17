import React, { useState } from 'react';
import { AuthUser } from '../types';
import { MOCK_HMO_PLANS, MOCK_EMPLOYEE_BENEFIT_RECORDS } from '../mockData';

interface BenefitsModuleViewProps {
  currentUser: AuthUser | null;
  onAddToast?: (toast: any) => void;
}

export const BenefitsModuleView: React.FC<BenefitsModuleViewProps> = ({
  currentUser,
  onAddToast,
}) => {
  const [activeTab, setActiveTab] = useState<'hmo' | 'dependents' | 'benefit-coverage' | 'benefit-utilization'>('hmo');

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
            <i className="bi bi-heart-pulse text-success me-2"></i> HMO & Hospital Benefits
          </h2>
          <p className="text-muted small mb-0">
            Healthcare Plans, Maximum Benefit Limits (MBL), Dependents Roster & Hospital Benefit Utilization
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
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'hmo' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('hmo')}
              >
                <i className="bi bi-shield-check me-1"></i> HMO Plans
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'dependents' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('dependents')}
              >
                <i className="bi bi-people me-1"></i> Dependents
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'benefit-coverage' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('benefit-coverage')}
              >
                <i className="bi bi-hospital me-1"></i> Benefit Coverage
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'benefit-utilization' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('benefit-utilization')}
              >
                <i className="bi bi-bar-chart-line me-1"></i> Benefit Utilization
              </button>
            </li>
          </ul>
        </div>

        {/* Tab 1: HMO Plans */}
        {activeTab === 'hmo' && (
          <div className="card-body p-4">
            <h5 className="h6 fw-bold mb-3">Institutional Healthcare & HMO Provider Plans (Maxicare DOH Program)</h5>
            <div className="row g-3">
              {MOCK_HMO_PLANS.map((plan) => (
                <div key={plan.id} className="col-12 col-md-4">
                  <div className="card h-100 border rounded-3 p-3">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <span className="badge bg-success-subtle text-success border border-success-subtle">{plan.tier}</span>
                      <strong className="text-dark small">{plan.provider}</strong>
                    </div>
                    <h5 className="h6 fw-bold text-dark mb-1">{plan.planName}</h5>
                    <div className="my-3 p-2 bg-light rounded-2">
                      <div className="text-muted small">Maximum Benefit Limit (MBL):</div>
                      <h4 className="h5 fw-bold text-success mb-0">{formatCurrency(plan.maxBenefitLimit)}</h4>
                    </div>
                    <ul className="list-unstyled small text-muted mb-0 d-flex flex-column gap-1">
                      <li><i className="bi bi-check2 text-success me-1"></i> Inpatient: {plan.inpatientCoverage}</li>
                      <li><i className="bi bi-check2 text-success me-1"></i> Outpatient: {plan.outpatientCoverage}</li>
                      <li><i className="bi bi-check2 text-success me-1"></i> Emergency: {plan.emergencyRoom}</li>
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Dependents */}
        {activeTab === 'dependents' && (
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="h6 fw-bold mb-0">Enrolled Dependents Roster</h5>
              <button
                type="button"
                className="btn btn-outline-success btn-sm"
                onClick={() => {
                  if (onAddToast) onAddToast({ title: 'Dependent Registration', description: 'Dependent registration window opened.', type: 'info' });
                }}
              >
                <i className="bi bi-person-plus me-1"></i> Register Dependent
              </button>
            </div>
            <div className="table-responsive border rounded-3">
              <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.85rem' }}>
                <thead className="table-light text-secondary text-uppercase" style={{ fontSize: '0.72rem' }}>
                  <tr>
                    <th className="ps-3">Employee Sponsor</th>
                    <th>Dependent Name</th>
                    <th>Relationship</th>
                    <th>Birth Date</th>
                    <th>HMO Card No.</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {MOCK_EMPLOYEE_BENEFIT_RECORDS.map((rec) =>
                    rec.dependents.map((dep) => (
                      <tr key={dep.id}>
                        <td className="ps-3 fw-semibold text-dark">{rec.employeeName}</td>
                        <td>{dep.fullName}</td>
                        <td><span className="badge bg-light text-dark border">{dep.relationship}</span></td>
                        <td className="text-muted">{dep.birthDate}</td>
                        <td className="text-secondary">{rec.hmoCardNumber}</td>
                        <td><span className="badge bg-success-subtle text-success">Active Enrolled</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Benefit Coverage */}
        {activeTab === 'benefit-coverage' && (
          <div className="card-body p-4">
            <h5 className="h6 fw-bold mb-3">Hospital Healthcare Benefit Matrix</h5>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <div className="p-3 border rounded-3 bg-light">
                  <h6 className="fw-bold text-dark mb-2"><i className="bi bi-hospital text-success me-2"></i>In-Hospital Employee Benefits</h6>
                  <ul className="list-unstyled small text-muted mb-0 d-flex flex-column gap-2">
                    <li>• Free Annual Physical Examination (APE) & Executive Checkup</li>
                    <li>• DJNRMHS Tala In-House Pharmacy Discount (100% on Formulary Drugs)</li>
                    <li>• PhilHealth Ward-to-Private Room Upgrade Subsidies</li>
                    <li>• Hospital Mental Health & Psychosocial Counseling Support</li>
                  </ul>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="p-3 border rounded-3 bg-light">
                  <h6 className="fw-bold text-dark mb-2"><i className="bi bi-shield-check text-primary me-2"></i>Special Risk & Hazard Protection</h6>
                  <ul className="list-unstyled small text-muted mb-0 d-flex flex-column gap-2">
                    <li>• Full Hospitalization Coverage for Occupational Injuries (RA 7305)</li>
                    <li>• Exposure Prophylaxis (Rabies, Hepatitis B, Tetanus, COVID)</li>
                    <li>• Group Term Life & Accidental Disability Insurance</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Benefit Utilization */}
        {activeTab === 'benefit-utilization' && (
          <div className="card-body p-4">
            <h5 className="h6 fw-bold mb-3">Staff Health Benefits Utilization Records</h5>
            <div className="table-responsive border rounded-3">
              <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.85rem' }}>
                <thead className="table-light text-secondary text-uppercase" style={{ fontSize: '0.72rem' }}>
                  <tr>
                    <th className="ps-3">Employee</th>
                    <th>Plan Tier</th>
                    <th>Max Benefit (MBL)</th>
                    <th>Utilized Amount</th>
                    <th>Remaining Balance</th>
                    <th>APE Status</th>
                  </tr>
                </thead>
                <tbody>
                  {MOCK_EMPLOYEE_BENEFIT_RECORDS.map((rec) => (
                    <tr key={rec.id}>
                      <td className="ps-3 fw-semibold text-dark">{rec.employeeName}</td>
                      <td><span className="badge bg-secondary-subtle text-secondary">{rec.hmoTier}</span></td>
                      <td>{formatCurrency(rec.maximumBenefitLimit)}</td>
                      <td className="text-danger fw-semibold">{formatCurrency(rec.utilizedAmount)}</td>
                      <td className="text-success fw-bold">{formatCurrency(rec.maximumBenefitLimit - rec.utilizedAmount)}</td>
                      <td>
                        <span className={`badge ${rec.apeStatus === 'Completed (Fit to Work)' ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {rec.apeStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
