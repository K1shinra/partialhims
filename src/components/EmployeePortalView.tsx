import React, { useState } from 'react';
import {
  User,
  CreditCard,
  FileText,
  HeartPulse,
  Receipt,
  Calendar,
  Download,
  Eye,
  Plus,
  ShieldCheck,
  Award,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Briefcase,
  Hospital,
  ChevronRight,
  Sparkles,
  Info,
  Layers,
  Send,
  X,
} from 'lucide-react';
import { AuthUser, PayrollPeriod, PayrollRecord } from '../types';
import { formatPHP } from '../utils/payrollCalculator';
import { MOCK_PAYROLL_RECORDS, MOCK_EMPLOYEES } from '../mockData';

interface EmployeePortalViewProps {
  currentUser: AuthUser;
  currentPeriod: PayrollPeriod;
  onViewPayslip: (record: PayrollRecord) => void;
  onNavigateToClaims: () => void;
  onNavigateToHMO: () => void;
  onAddToast?: (type: 'success' | 'error' | 'info' | 'warning', title: string, message: string) => void;
}

export const EmployeePortalView: React.FC<EmployeePortalViewProps> = ({
  currentUser,
  currentPeriod,
  onViewPayslip,
  onNavigateToClaims,
  onNavigateToHMO,
  onAddToast,
}) => {
  // Find employee profile or fallback to Dr. Roberto Gomez
  const employeeProfile =
    MOCK_EMPLOYEES.find((e) => e.name.toLowerCase().includes(currentUser.employeeName.toLowerCase().split(' ')[1] || '')) ||
    MOCK_EMPLOYEES.find((e) => e.id === 'EMP-001') ||
    MOCK_EMPLOYEES[0];

  // Find payroll record for this employee
  const currentRecord =
    MOCK_PAYROLL_RECORDS.find(
      (r) => r.employeeId === employeeProfile.id || r.employeeName.includes(currentUser.employeeName.split(' ')[0])
    ) || MOCK_PAYROLL_RECORDS[0];

  // Quick Claim Modal State
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimType, setClaimType] = useState('Medical Expenses Reimbursement');
  const [claimAmount, setClaimAmount] = useState('');
  const [claimDescription, setClaimDescription] = useState('');
  const [claimReceiptNo, setClaimReceiptNo] = useState('');

  // Local claims list for dynamic submission
  const [recentClaims, setRecentClaims] = useState([
    {
      id: 'CLM-2026-089',
      type: 'Magna Carta Hazard Duty Allowance',
      amount: 6250.0,
      date: 'Aug 12, 2026',
      status: 'Approved',
      receiptRef: 'DOH-TALA-HAZ-08',
    },
    {
      id: 'CLM-2026-074',
      type: 'Surgical Scrubs & PPE Subsidy',
      amount: 3500.0,
      date: 'Jul 28, 2026',
      status: 'Paid',
      receiptRef: 'OR-8839201',
    },
    {
      id: 'CLM-2026-052',
      type: 'Medical CME Conference Registration',
      amount: 4500.0,
      date: 'Jul 15, 2026',
      status: 'Paid',
      receiptRef: 'PMA-2026-441',
    },
  ]);

  const handleSubmitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(claimAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      if (onAddToast) onAddToast('error', 'Invalid Amount', 'Please enter a valid claim amount.');
      return;
    }
    if (!claimDescription.trim()) {
      if (onAddToast) onAddToast('error', 'Description Required', 'Please provide particulars for the claim.');
      return;
    }

    const newClaim = {
      id: `CLM-2026-${Math.floor(100 + Math.random() * 900)}`,
      type: claimType,
      amount: amountNum,
      date: 'Aug 17, 2026',
      status: 'Under Review',
      receiptRef: claimReceiptNo || `REC-${Date.now().toString().slice(-6)}`,
    };

    setRecentClaims([newClaim, ...recentClaims]);
    setShowClaimModal(false);
    setClaimAmount('');
    setClaimDescription('');
    setClaimReceiptNo('');

    if (onAddToast) {
      onAddToast(
        'success',
        'Claim Submitted',
        `Your claim ${newClaim.id} for ${formatPHP(amountNum)} has been submitted for HR & Finance verification.`
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome Profile Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 rounded-2xl p-6 text-white shadow-lg border border-slate-700/60 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-emerald-500/5 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-600 border-2 border-emerald-400/40 flex items-center justify-center text-white text-2xl font-bold shadow-md shadow-emerald-950/60 flex-shrink-0">
              {currentUser.employeeName.charAt(0)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  {currentUser.employeeName}
                </h1>
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                  {currentUser.role}
                </span>
                <span className="bg-slate-700/80 text-slate-300 text-xs px-2 py-0.5 rounded-md font-mono">
                  ID: {currentUser.employeeId}
                </span>
              </div>
              <p className="text-sm text-slate-300 flex items-center gap-2">
                <span>{currentUser.title}</span>
                <span className="text-slate-500">•</span>
                <span className="text-emerald-400 font-medium">{currentUser.department}</span>
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Hospital className="w-3.5 h-3.5 text-emerald-400" /> Tala Sanitarium Campus
                </span>
                <span>•</span>
                <span>Status: <strong className="text-slate-200">Regular / Permanent</strong></span>
                <span>•</span>
                <span>Payroll Mode: <strong className="text-emerald-300">LBP Direct Deposit</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button
              type="button"
              onClick={() => onViewPayslip(currentRecord)}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-emerald-900/40 hover:shadow-lg"
            >
              <Eye className="w-4 h-4" />
              View Latest Payslip
            </button>
            <button
              type="button"
              onClick={() => setShowClaimModal(true)}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl border border-slate-700 transition-colors"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              File Claim
            </button>
          </div>
        </div>
      </div>

      {/* Key Metric Highlights (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current Net Pay Card */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Latest Net Payout
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight mb-1">
            {formatPHP(currentRecord.netPay)}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>Period: {currentPeriod.name.split(' ')[0]} {currentPeriod.year}</span>
            <span className="text-emerald-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Credited
            </span>
          </div>
        </div>

        {/* Magna Carta Benefits Card */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Magna Carta Allowances
            </span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight mb-1">
            {formatPHP(currentRecord.earnings.hazardPay + currentRecord.earnings.subsistenceLaundryAllowance)}
          </div>
          <div className="text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
            <span>RA 7305 Public Health Worker</span>
            <span className="text-indigo-600 font-medium">Hazard + Laundry</span>
          </div>
        </div>

        {/* HMO Coverage Status */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              HMO & Health Coverage
            </span>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
              <HeartPulse className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight mb-1">
            ₱300,000
          </div>
          <div className="text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
            <span>Maxicare VIP Comprehensive</span>
            <span className="text-emerald-600 font-semibold">2 Dependents Active</span>
          </div>
        </div>

        {/* Available Leave Credits */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Leave Credits Balance
            </span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight mb-1">
            32.5 Days
          </div>
          <div className="text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
            <span>VL: 14.5 | SL: 18.0</span>
            <span className="text-amber-600 font-medium">+5 Magna Carta Days</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid: Payslip Breakdown & Claims Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Recent Payslip Summary (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Electronic Payslip Breakdown
                </h2>
                <p className="text-xs text-slate-500">
                  Period: {currentPeriod.name} ({currentPeriod.cutoffStartDate} to {currentPeriod.cutoffEndDate})
                </p>
              </div>
              <button
                type="button"
                onClick={() => onViewPayslip(currentRecord)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                Full Payslip View
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Earnings Section */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-3 flex items-center justify-between">
                  <span>Gross Earnings</span>
                  <span className="text-sm font-extrabold text-slate-900">{formatPHP(currentRecord.grossPay)}</span>
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-xs text-slate-500 block">Basic Monthly Salary</span>
                    <span className="font-bold text-slate-800">{formatPHP(currentRecord.earnings.basicPay)}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-xs text-slate-500 block">Hazard Pay (RA 7305 - 25%)</span>
                    <span className="font-bold text-emerald-700">+{formatPHP(currentRecord.earnings.hazardPay)}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-xs text-slate-500 block">Subsistence & Laundry</span>
                    <span className="font-bold text-slate-800">+{formatPHP(currentRecord.earnings.subsistenceLaundryAllowance)}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-xs text-slate-500 block">Night Diff & Overtime</span>
                    <span className="font-bold text-slate-800">+{formatPHP(currentRecord.earnings.nightDifferential + currentRecord.earnings.overtimePay)}</span>
                  </div>
                </div>
              </div>

              {/* Deductions Section */}
              <div className="pt-3 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700 mb-3 flex items-center justify-between">
                  <span>Mandatory & Statutory Deductions</span>
                  <span className="text-sm font-extrabold text-slate-900">{formatPHP(currentRecord.totalDeductions)}</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-2.5 bg-rose-50/50 rounded-lg border border-rose-100">
                    <span className="text-slate-500 block">GSIS (9%)</span>
                    <span className="font-semibold text-slate-800">{formatPHP(currentRecord.deductions.sssGsis)}</span>
                  </div>
                  <div className="p-2.5 bg-rose-50/50 rounded-lg border border-rose-100">
                    <span className="text-slate-500 block">PhilHealth (5%)</span>
                    <span className="font-semibold text-slate-800">{formatPHP(currentRecord.deductions.philHealth)}</span>
                  </div>
                  <div className="p-2.5 bg-rose-50/50 rounded-lg border border-rose-100">
                    <span className="text-slate-500 block">Pag-IBIG / HDMF</span>
                    <span className="font-semibold text-slate-800">{formatPHP(currentRecord.deductions.pagIbig)}</span>
                  </div>
                  <div className="p-2.5 bg-rose-50/50 rounded-lg border border-rose-100">
                    <span className="text-slate-500 block">Withholding Tax (TRAIN)</span>
                    <span className="font-semibold text-slate-800">{formatPHP(currentRecord.deductions.withholdingTax)}</span>
                  </div>
                  <div className="p-2.5 bg-rose-50/50 rounded-lg border border-rose-100">
                    <span className="text-slate-500 block">Provident Fund</span>
                    <span className="font-semibold text-slate-800">{formatPHP(currentRecord.deductions.providentFund)}</span>
                  </div>
                  <div className="p-2.5 bg-rose-50/50 rounded-lg border border-rose-100">
                    <span className="text-slate-500 block">Loans / Other</span>
                    <span className="font-semibold text-slate-800">{formatPHP(currentRecord.deductions.loansAndOtherDeductions)}</span>
                  </div>
                </div>
              </div>

              {/* Net Payout Summary Banner */}
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wide block">
                    Take-Home Net Salary
                  </span>
                  <span className="text-xs text-emerald-600">
                    Directly transferred to Land Bank Account: {employeeProfile.bankAccountNumber || '•••• 7721'}
                  </span>
                </div>
                <div className="text-xl font-black text-emerald-900">
                  {formatPHP(currentRecord.netPay)}
                </div>
              </div>
            </div>
          </div>

          {/* Statutory Registration Badges */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Government Numbers & Institutional Profile
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">GSIS BP No.</span>
                <span className="font-mono font-bold text-slate-800">{employeeProfile.sssNumber || '2000-88192-3'}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">PhilHealth ID</span>
                <span className="font-mono font-bold text-slate-800">{employeeProfile.philhealthNumber || '12-05492819-2'}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Pag-IBIG MID</span>
                <span className="font-mono font-bold text-slate-800">{employeeProfile.pagIbigNumber || '1210-9928-1120'}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">BIR TIN</span>
                <span className="font-mono font-bold text-slate-800">{employeeProfile.tinNumber || '442-190-281-000'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Claims, HMO & Quick Actions (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Claims Status Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  My Reimbursement Claims
                </h2>
                <p className="text-xs text-slate-500">Medical, uniform & travel expenses</p>
              </div>
              <button
                type="button"
                onClick={() => setShowClaimModal(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                New Claim
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {recentClaims.map((claim) => (
                <div key={claim.id} className="p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {claim.type}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      claim.status === 'Paid'
                        ? 'bg-emerald-100 text-emerald-800'
                        : claim.status === 'Approved'
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {claim.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono text-slate-400">{claim.id} • {claim.date}</span>
                    <span className="font-bold text-slate-900">{formatPHP(claim.amount)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={onNavigateToClaims}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
              >
                Go to Claims & Reimbursement Module <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* HMO & Clinic Benefits Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  HMO & Dependents Coverage
                </h2>
                <p className="text-xs text-slate-500">Dr. Jose N. Rodriguez Memorial Hospital</p>
              </div>
              <button
                type="button"
                onClick={onNavigateToHMO}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg transition-colors"
              >
                Manage
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
                <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-sm">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-emerald-950 block">Maxicare Hospital Platinum</span>
                  <span className="text-[11px] text-emerald-700">Policy: MX-DOH-2026-9901 | Active</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Enrolled Dependents (2)
                </span>
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-800 block">Maria Gomez</span>
                    <span className="text-[10px] text-slate-500">Spouse • MBL ₱150,000</span>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-semibold">Active</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-800 block">Lucas Gomez</span>
                    <span className="text-[10px] text-slate-500">Child (Minor) • MBL ₱150,000</span>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-semibold">Active</span>
                </div>
              </div>
            </div>
          </div>

          {/* Hospital Bulletin / Announcements */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-5 text-white shadow-sm border border-slate-700">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Hospital HR Announcements
              </h3>
            </div>
            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="font-bold text-white block mb-1">
                  13th Month & Year-End Cash Gift Schedule
                </span>
                <p className="text-slate-400 leading-relaxed">
                  The first tranche of the 2026 Year-End Bonus and Cash Gift will be credited on November 15, 2026 via LBP direct deposit.
                </p>
              </div>
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="font-bold text-white block mb-1">
                  Annual Physical Examination (APE) 2026
                </span>
                <p className="text-slate-400 leading-relaxed">
                  Complimentary hospital APE for all medical & non-medical personnel is ongoing at Building 3 Clinic.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Claim Filing Modal */}
      {showClaimModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-600" />
                <h3 className="text-lg font-bold text-slate-900">
                  File Reimbursement Claim
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowClaimModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitClaim} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Claim Category
                </label>
                <select
                  value={claimType}
                  onChange={(e) => setClaimType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option>Medical Expenses Reimbursement</option>
                  <option>Magna Carta Hazard Duty Allowance</option>
                  <option>Surgical Scrubs & PPE Subsidy</option>
                  <option>Official Hospital Travel / Per Diem</option>
                  <option>Medical CME & Training Subsidy</option>
                  <option>Uniform & Clothing Allowance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Claim Amount (PHP ₱)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 4500.00"
                  value={claimAmount}
                  onChange={(e) => setClaimAmount(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Official Receipt / Document Reference No.
                </label>
                <input
                  type="text"
                  placeholder="e.g. OR-2026-99182"
                  value={claimReceiptNo}
                  onChange={(e) => setClaimReceiptNo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Particulars & Justification
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe the nature of expense and hospital department justification..."
                  value={claimDescription}
                  onChange={(e) => setClaimDescription(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowClaimModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl shadow-md transition-all"
                >
                  <Send className="w-4 h-4" />
                  Submit Claim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
