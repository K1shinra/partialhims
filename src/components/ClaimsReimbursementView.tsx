import React, { useState } from 'react';
import {
  Receipt,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  DollarSign,
  Download,
  Filter,
  Check,
  X,
  CreditCard,
  Building,
  Upload,
  Calendar,
  User,
} from 'lucide-react';
import { ClaimCategory, ClaimStatus, HospitalClaim } from '../types';
import { MOCK_EMPLOYEES, MOCK_HOSPITAL_CLAIMS } from '../mockData';

interface ClaimsReimbursementViewProps {
  onAddToast?: (type: 'success' | 'warning' | 'error' | 'info', title: string, message: string) => void;
}

export const ClaimsReimbursementView: React.FC<ClaimsReimbursementViewProps> = ({ onAddToast }) => {
  const [claims, setClaims] = useState<HospitalClaim[]>(MOCK_HOSPITAL_CLAIMS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Modal states
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedClaimForReview, setSelectedClaimForReview] = useState<HospitalClaim | null>(null);

  // Form states
  const [claimantId, setClaimantId] = useState(MOCK_EMPLOYEES[0]?.id || '');
  const [category, setCategory] = useState<ClaimCategory>('Continuing Medical Education (CME)');
  const [amount, setAmount] = useState<number>(3500);
  const [expenseDate, setExpenseDate] = useState('2026-08-10');
  const [orNumber, setOrNumber] = useState('');
  const [description, setDescription] = useState('');

  // Review modal inputs
  const [auditNotes, setAuditNotes] = useState('');
  const [dvNumber, setDvNumber] = useState('');

  // Calculations
  const totalClaimsAmount = claims.reduce((acc, c) => acc + c.amount, 0);
  const approvedAmount = claims
    .filter((c) => c.status === 'Approved for Disbursement' || c.status === 'Cheque / LBP Credit Issued')
    .reduce((acc, c) => acc + c.amount, 0);
  const pendingReviewCount = claims.filter((c) => c.status === 'Submitted' || c.status === 'Auditing Review').length;

  const filteredClaims = claims.filter((c) => {
    const matchesSearch =
      c.claimantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.orInvoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || c.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleSubmitNewClaim = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = MOCK_EMPLOYEES.find((e) => e.id === claimantId);
    if (!emp) return;

    const newClaim: HospitalClaim = {
      id: `CLM-2026-${String(claims.length + 81).padStart(3, '0')}`,
      claimantId: emp.id,
      claimantName: emp.name,
      department: emp.department,
      position: emp.position,
      category,
      amount: Number(amount),
      filingDate: new Date().toISOString().split('T')[0],
      expenseDate,
      orInvoiceNumber: orNumber || `OR-GEN-${Math.floor(100000 + Math.random() * 900000)}`,
      description,
      status: 'Submitted',
    };

    setClaims([newClaim, ...claims]);
    setShowSubmitModal(false);
    // Reset form
    setOrNumber('');
    setDescription('');
    if (onAddToast) {
      onAddToast('success', 'Claim Filed', `Reimbursement claim ${newClaim.id} for ₱${newClaim.amount.toLocaleString()} submitted.`);
    }
  };

  const handleUpdateClaimStatus = (id: string, newStatus: ClaimStatus) => {
    setClaims((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status: newStatus,
              auditNotes: auditNotes || c.auditNotes,
              disbursementVoucherNo: dvNumber || c.disbursementVoucherNo || `DV-2026-08-0${Math.floor(10 + Math.random() * 90)}`,
              reviewedBy: 'Adelina Ramos, CPA (Finance Head)',
              reviewDate: new Date().toISOString().split('T')[0],
            }
          : c
      )
    );
    setSelectedClaimForReview(null);
    setAuditNotes('');
    setDvNumber('');
    if (onAddToast) {
      onAddToast('info', 'Status Updated', `Claim ${id} transitioned to ${newStatus}.`);
    }
  };

  const exportClaimsCSV = () => {
    const headers = ['Claim ID', 'Claimant', 'Department', 'Category', 'Amount', 'Filing Date', 'OR Number', 'Status', 'DV Number'];
    const rows = filteredClaims.map((c) => [
      c.id,
      `"${c.claimantName}"`,
      c.department,
      `"${c.category}"`,
      c.amount,
      c.filingDate,
      c.orInvoiceNumber,
      c.status,
      c.disbursementVoucherNo || 'N/A',
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `DJNRMHS_Claims_Register_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                Claims and Reimbursement Processing
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Staff Official Expenses, PhilHealth Duty Subsidies, CME Allowances, & Disbursement Vouchers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportClaimsCSV}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium px-3 py-2 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setShowSubmitModal(true)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>File New Claim</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Total Claims Filed</span>
            <Receipt className="w-4 h-4 text-slate-600" />
          </div>
          <p className="text-2xl font-bold text-slate-800 font-mono">
            ₱{totalClaimsAmount.toLocaleString()}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 inline-block">
            {claims.length} Records in Ledger
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Pending Accounting Audit</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-amber-700">{pendingReviewCount}</p>
          <span className="text-[11px] text-amber-600 font-medium mt-1 inline-block">
            Awaiting Voucher Sign-off
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Disbursed / Paid (LBP)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-800 font-mono">
            ₱{approvedAmount.toLocaleString()}
          </p>
          <span className="text-[11px] text-emerald-600 font-medium mt-1 inline-block">
            Credited to Hospital Payroll
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Average Processing Time</span>
            <CreditCard className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-slate-800">2.4 Days</p>
          <span className="text-[11px] text-slate-500 mt-1 inline-block">
            Fast-Track DOH Workflow
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search claimant, OR#, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Auditing Review">Auditing Review</option>
              <option value="Approved for Disbursement">Approved for Disbursement</option>
              <option value="Cheque / LBP Credit Issued">Cheque / LBP Credit Issued</option>
              <option value="Rejected / Incomplete Docs">Rejected / Incomplete Docs</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none"
            >
              <option value="All">All Categories</option>
              <option value="Continuing Medical Education (CME)">CME & Training</option>
              <option value="Special Risk / PPE Emergency">PPE & Emergency</option>
              <option value="PhilHealth Duty Hazard Subsidy">PhilHealth Duty Hazard</option>
              <option value="Official Travel / Hospital Transfer">Official Travel</option>
              <option value="On-Call Transpo & Meal Subsidy">On-Call Transpo / Meal</option>
            </select>
          </div>
        </div>
      </div>

      {/* Claims Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Claim ID & Claimant</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Expense Category</th>
                <th className="px-4 py-3">OR / Invoice #</th>
                <th className="px-4 py-3">Amount (₱)</th>
                <th className="px-4 py-3">Expense Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClaims.map((claim) => (
                <tr key={claim.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-4 py-3 font-medium">
                    <div className="font-semibold text-slate-800">{claim.claimantName}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{claim.id} • {claim.claimantId}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-slate-700">{claim.department}</span>
                    <div className="text-[10px] text-slate-400">{claim.position}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded text-[11px]">
                      {claim.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-600 text-[11px]">
                    {claim.orInvoiceNumber}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-slate-900 text-xs">
                    ₱{claim.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-[11px]">
                    {claim.expenseDate}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        claim.status === 'Cheque / LBP Credit Issued'
                          ? 'bg-emerald-100 text-emerald-800'
                          : claim.status === 'Approved for Disbursement'
                          ? 'bg-blue-100 text-blue-800'
                          : claim.status === 'Auditing Review'
                          ? 'bg-amber-100 text-amber-800'
                          : claim.status === 'Rejected / Incomplete Docs'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {claim.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => {
                        setSelectedClaimForReview(claim);
                        setAuditNotes(claim.auditNotes || '');
                        setDvNumber(claim.disbursementVoucherNo || '');
                      }}
                      className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded transition-colors"
                    >
                      Audit / Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* FILE NEW CLAIM MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-600" />
                <h2 className="font-bold text-slate-800 text-sm">
                  File Hospital Reimbursement / Expense Claim
                </h2>
              </div>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg leading-none"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmitNewClaim} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Claimant (Hospital Personnel)</label>
                <select
                  value={claimantId}
                  onChange={(e) => setClaimantId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                >
                  {MOCK_EMPLOYEES.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.position} ({emp.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Expense Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                >
                  <option value="Continuing Medical Education (CME)">Continuing Medical Education (CME)</option>
                  <option value="Special Risk / PPE Emergency">Special Risk / PPE Emergency Procurement</option>
                  <option value="PhilHealth Duty Hazard Subsidy">PhilHealth Duty Hazard Subsidy</option>
                  <option value="Official Travel / Hospital Transfer">Official Travel / Hospital Patient Transfer</option>
                  <option value="On-Call Transpo & Meal Subsidy">On-Call Transpo & Meal Subsidy</option>
                  <option value="Medical Supplies Out-of-Pocket">Medical Supplies Out-of-Pocket</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Claim Amount (₱)</label>
                  <input
                    type="number"
                    min="100"
                    step="10"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Expense Date</label>
                  <input
                    type="date"
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Official Receipt (OR) / Invoice Number</label>
                <input
                  type="text"
                  placeholder="e.g. OR-994821 or INV-MED-04"
                  value={orNumber}
                  onChange={(e) => setOrNumber(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Expense Description & Justification</label>
                <textarea
                  rows={2}
                  placeholder="Provide clinical or official duty context..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                  required
                />
              </div>

              <div className="p-3 bg-slate-50 border border-dashed border-slate-300 rounded-lg text-center cursor-pointer hover:bg-slate-100/80 transition-colors">
                <Upload className="w-4 h-4 mx-auto text-slate-400 mb-1" />
                <span className="text-[11px] text-slate-600 font-medium">
                  Click or drag scanned Official Receipt / Cash Invoice PDF/JPG
                </span>
                <span className="text-[10px] text-slate-400 block">DOH Accounting requires validated BIR OR</span>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-xs"
                >
                  Submit for Accounting Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CLAIM AUDIT / REVIEW MODAL */}
      {selectedClaimForReview && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-bold text-slate-800 text-sm">
                Accounting Audit & Disbursement Sign-off
              </h2>
              <button
                onClick={() => setSelectedClaimForReview(null)}
                className="text-slate-400 hover:text-slate-600 text-lg leading-none"
              >
                ×
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Claimant:</span>
                  <span className="font-semibold text-slate-800">{selectedClaimForReview.claimantName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Department / Role:</span>
                  <span className="text-slate-700">{selectedClaimForReview.department} • {selectedClaimForReview.position}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount:</span>
                  <span className="font-mono font-bold text-emerald-700 text-sm">
                    ₱{selectedClaimForReview.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Official Receipt #:</span>
                  <span className="font-mono text-slate-700">{selectedClaimForReview.orInvoiceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Description:</span>
                  <span className="text-slate-700 text-right max-w-xs">{selectedClaimForReview.description}</span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Disbursement Voucher No. (DV Number)
                </label>
                <input
                  type="text"
                  placeholder="e.g. DV-2026-08-042"
                  value={dvNumber}
                  onChange={(e) => setDvNumber(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Auditing Notes / Recommendation
                </label>
                <textarea
                  rows={2}
                  placeholder="Accounting validation remarks..."
                  value={auditNotes}
                  onChange={(e) => setAuditNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                />
              </div>

              <div className="flex flex-wrap justify-between gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleUpdateClaimStatus(selectedClaimForReview.id, 'Rejected / Incomplete Docs')}
                  className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 font-medium hover:bg-rose-50"
                >
                  Reject Claim
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleUpdateClaimStatus(selectedClaimForReview.id, 'Approved for Disbursement')}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                  >
                    Approve for Disbursement
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateClaimStatus(selectedClaimForReview.id, 'Cheque / LBP Credit Issued')}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-xs"
                  >
                    Issue LBP Credit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
