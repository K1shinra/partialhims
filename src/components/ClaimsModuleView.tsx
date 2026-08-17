import React, { useState } from 'react';
import { AuthUser, HospitalClaim, ClaimCategory } from '../types';
import { MOCK_CLAIMS } from '../mockData';

interface ClaimsModuleViewProps {
  currentUser: AuthUser | null;
  onAddToast?: (toast: any) => void;
}

export const ClaimsModuleView: React.FC<ClaimsModuleViewProps> = ({
  currentUser,
  onAddToast,
}) => {
  const [activeTab, setActiveTab] = useState<'claims-list' | 'submit-claim' | 'claim-review' | 'claim-history'>('claims-list');
  const [claims, setClaims] = useState<HospitalClaim[]>(MOCK_CLAIMS);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Submit Claim Form State
  const [formData, setFormData] = useState({
    category: 'Continuing Medical Education (CME)' as ClaimCategory,
    amount: '',
    expenseDate: new Date().toISOString().split('T')[0],
    orInvoiceNumber: '',
    description: '',
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      maximumFractionDigits: 2,
    }).format(val);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || !formData.orInvoiceNumber || !formData.description) {
      if (onAddToast) onAddToast({ title: 'Validation Error', description: 'Please complete all required claim fields.', type: 'alert' });
      return;
    }

    const newClaim: HospitalClaim = {
      id: `CLM-${Date.now().toString().slice(-4)}`,
      claimantId: currentUser?.id || 'EMP-0101',
      claimantName: currentUser?.name || 'Hospital Personnel',
      department: 'Medical Services',
      position: 'Medical Specialist II',
      category: formData.category,
      amount: parseFloat(formData.amount),
      filingDate: new Date().toISOString().split('T')[0],
      expenseDate: formData.expenseDate,
      orInvoiceNumber: formData.orInvoiceNumber,
      description: formData.description,
      status: 'Submitted',
    };

    setClaims([newClaim, ...claims]);
    setFormData({
      category: 'Continuing Medical Education (CME)',
      amount: '',
      expenseDate: new Date().toISOString().split('T')[0],
      orInvoiceNumber: '',
      description: '',
    });
    setActiveTab('claims-list');
    if (onAddToast) onAddToast({ title: 'Claim Filed', description: `Reimbursement claim ${newClaim.id} successfully lodged for auditing.`, type: 'success' });
  };

  const handleApproveClaim = (claimId: string) => {
    setClaims(claims.map((c) => (c.id === claimId ? { ...c, status: 'Approved for Disbursement', reviewedBy: currentUser?.name } : c)));
    if (onAddToast) onAddToast({ title: 'Claim Approved', description: `Claim ${claimId} approved for disbursement voucher.`, type: 'success' });
  };

  const filteredClaims = claims.filter((c) => {
    const matchesCat = categoryFilter === 'All' || c.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesCat && matchesStatus;
  });

  const categories = [
    'All',
    'PhilHealth Duty Hazard Subsidy',
    'Continuing Medical Education (CME)',
    'Special Risk / PPE Emergency',
    'Official Travel / Hospital Transfer',
    'On-Call Transpo & Meal Subsidy',
    'Medical Supplies Out-of-Pocket',
  ];

  return (
    <div className="container-fluid p-4">
      {/* Module Title Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">
            <i className="bi bi-receipt text-success me-2"></i> Claims & Expense Reimbursement
          </h2>
          <p className="text-muted small mb-0">
            Staff Out-of-Pocket Expenses, CME Subsidies, Duty Allowances & Disbursement Vouchers
          </p>
        </div>

        <button
          type="button"
          className="btn btn-success btn-sm"
          onClick={() => setActiveTab('submit-claim')}
        >
          <i className="bi bi-plus-circle me-1"></i> File New Claim
        </button>
      </div>

      {/* Bootstrap 5.3 Nav Tabs */}
      <div className="card border-0 shadow-sm rounded-3 mb-4">
        <div className="card-header bg-white border-bottom p-2">
          <ul className="nav nav-pills card-header-pills gap-1" style={{ fontSize: '0.85rem' }}>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'claims-list' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('claims-list')}
              >
                <i className="bi bi-list-check me-1"></i> Claims List ({claims.length})
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'submit-claim' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('submit-claim')}
              >
                <i className="bi bi-file-earmark-plus me-1"></i> Submit Claim
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'claim-review' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('claim-review')}
              >
                <i className="bi bi-clipboard-check me-1"></i> Claim Review & Audit
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'claim-history' ? 'active bg-success text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('claim-history')}
              >
                <i className="bi bi-clock-history me-1"></i> Claim History
              </button>
            </li>
          </ul>
        </div>

        {/* Tab 1: Claims List */}
        {activeTab === 'claims-list' && (
          <div className="card-body p-4">
            <div className="row g-3 align-items-center mb-3">
              <div className="col-12 col-md-6">
                <select
                  className="form-select form-select-sm"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      Category: {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-md-6 text-md-end">
                <span className="text-muted small">{filteredClaims.length} Claims Found</span>
              </div>
            </div>

            <div className="table-responsive border rounded-3">
              <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.85rem' }}>
                <thead className="table-light text-secondary text-uppercase" style={{ fontSize: '0.72rem' }}>
                  <tr>
                    <th className="ps-3">Claim ID</th>
                    <th>Claimant</th>
                    <th>Category</th>
                    <th>OR / Invoice</th>
                    <th>Amount</th>
                    <th>Filing Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClaims.map((c) => (
                    <tr key={c.id}>
                      <td className="ps-3 fw-bold text-success">{c.id}</td>
                      <td>
                        <div className="fw-semibold text-dark">{c.claimantName}</div>
                        <div className="text-muted" style={{ fontSize: '0.72rem' }}>{c.department}</div>
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border">{c.category}</span>
                      </td>
                      <td className="text-muted">{c.orInvoiceNumber}</td>
                      <td className="fw-bold text-dark">{formatCurrency(c.amount)}</td>
                      <td className="text-muted">{c.filingDate}</td>
                      <td>
                        <span className={`badge ${
                          c.status === 'Approved for Disbursement'
                            ? 'bg-success'
                            : c.status === 'Submitted'
                            ? 'bg-warning text-dark'
                            : 'bg-info text-dark'
                        }`}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Submit Claim */}
        {activeTab === 'submit-claim' && (
          <div className="card-body p-4">
            <h5 className="h6 fw-bold mb-3">Reimbursement Claim Application Form</h5>
            <form onSubmit={handleFormSubmit} className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold text-dark">Claim Category *</label>
                <select
                  className="form-select form-select-sm"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as ClaimCategory })}
                >
                  <option value="Continuing Medical Education (CME)">Continuing Medical Education (CME)</option>
                  <option value="PhilHealth Duty Hazard Subsidy">PhilHealth Duty Hazard Subsidy</option>
                  <option value="Special Risk / PPE Emergency">Special Risk / PPE Emergency</option>
                  <option value="Official Travel / Hospital Transfer">Official Travel / Hospital Transfer</option>
                  <option value="On-Call Transpo & Meal Subsidy">On-Call Transpo & Meal Subsidy</option>
                  <option value="Medical Supplies Out-of-Pocket">Medical Supplies Out-of-Pocket</option>
                </select>
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold text-dark">Amount (PHP) *</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control form-control-sm"
                  placeholder="e.g. 3500.00"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold text-dark">Official Receipt (OR) / Invoice No. *</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="e.g. OR-2026-98124"
                  value={formData.orInvoiceNumber}
                  onChange={(e) => setFormData({ ...formData, orInvoiceNumber: e.target.value })}
                  required
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold text-dark">Expense Incurred Date *</label>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  value={formData.expenseDate}
                  onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })}
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold text-dark">Hospital Purpose & Justification *</label>
                <textarea
                  rows={3}
                  className="form-control form-control-sm"
                  placeholder="State the official hospital reason for the expense..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>

              <div className="col-12 d-flex gap-2">
                <button type="submit" className="btn btn-success btn-sm px-4">
                  <i className="bi bi-send me-1"></i> Submit for Audit Review
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setActiveTab('claims-list')}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 3: Claim Review & Audit */}
        {activeTab === 'claim-review' && (
          <div className="card-body p-4">
            <h5 className="h6 fw-bold mb-3">Pending Claims for Hospital Audit & Disbursement Vouchers</h5>
            <div className="row g-3">
              {claims
                .filter((c) => c.status === 'Submitted' || c.status === 'Auditing Review')
                .map((c) => (
                  <div key={c.id} className="col-12 col-md-6">
                    <div className="card border p-3">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <h6 className="fw-bold mb-0 text-dark">{c.claimantName}</h6>
                          <span className="text-muted small">{c.department} • Ref: {c.orInvoiceNumber}</span>
                        </div>
                        <span className="badge bg-warning text-dark">{c.status}</span>
                      </div>
                      <p className="text-muted small mb-2">{c.description}</p>
                      <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                        <strong className="text-success">{formatCurrency(c.amount)}</strong>
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          onClick={() => handleApproveClaim(c.id)}
                        >
                          <i className="bi bi-check-lg me-1"></i> Approve Voucher
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Tab 4: Claim History */}
        {activeTab === 'claim-history' && (
          <div className="card-body p-4">
            <h5 className="h6 fw-bold mb-3">Disbursed & Processed Reimbursements Archive</h5>
            <div className="table-responsive border rounded-3">
              <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.85rem' }}>
                <thead className="table-light text-secondary text-uppercase" style={{ fontSize: '0.72rem' }}>
                  <tr>
                    <th className="ps-3">Claim ID</th>
                    <th>Claimant</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Disbursement Status</th>
                  </tr>
                </thead>
                <tbody>
                  {claims
                    .filter((c) => c.status === 'Approved for Disbursement')
                    .map((c) => (
                      <tr key={c.id}>
                        <td className="ps-3 fw-bold text-success">{c.id}</td>
                        <td>{c.claimantName}</td>
                        <td>{c.category}</td>
                        <td className="fw-bold">{formatCurrency(c.amount)}</td>
                        <td><span className="badge bg-success">Disbursed via LBP</span></td>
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
