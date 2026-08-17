import React, { useState } from 'react';
import {
  CreditCard,
  Building2,
  DollarSign,
  TrendingDown,
  TrendingUp,
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  Download,
  FileText,
  Search,
  Filter,
  Eye,
  Check,
  ArrowUpRight,
  Landmark,
  ShieldCheck,
  Layers,
  ChevronRight,
  ExternalLink,
  Printer,
  Sparkles,
  PieChart,
} from 'lucide-react';
import { AuthUser, PayrollPeriod, PayrollRecord } from '../types';
import { formatPHP } from '../utils/payrollCalculator';

interface FinanceDashboardViewProps {
  currentUser: AuthUser;
  currentPeriod: PayrollPeriod;
  records: PayrollRecord[];
  onOpenReviewPayroll: () => void;
  onViewPayslip: (record: PayrollRecord) => void;
  onNavigateToReports: () => void;
  onNavigateToClaims: () => void;
  onAddToast?: (type: 'success' | 'error' | 'info' | 'warning', title: string, message: string) => void;
}

export const FinanceDashboardView: React.FC<FinanceDashboardViewProps> = ({
  currentUser,
  currentPeriod,
  records,
  onOpenReviewPayroll,
  onViewPayslip,
  onNavigateToReports,
  onNavigateToClaims,
  onAddToast,
}) => {
  // Aggregate Finance Totals
  const totalGrossPay = records.reduce((acc, r) => acc + r.grossPay, 0);
  const totalDeductions = records.reduce((acc, r) => acc + r.totalDeductions, 0);
  const totalNetDisbursement = records.reduce((acc, r) => acc + r.netPay, 0);

  // Statutory Breakdowns
  const totalGSIS = records.reduce((acc, r) => acc + r.deductions.sssGsis, 0);
  const totalPhilHealth = records.reduce((acc, r) => acc + r.deductions.philHealth, 0);
  const totalPagIbig = records.reduce((acc, r) => acc + r.deductions.pagIbig, 0);
  const totalTaxWithheld = records.reduce((acc, r) => acc + r.deductions.withholdingTax, 0);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');

  // Transmittal Status State
  const [transmittalStatus, setTransmittalStatus] = useState<'Pending' | 'Transmitted' | 'Exported'>('Pending');

  const filteredRecords = records.filter((r) => {
    const matchesSearch =
      r.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = deptFilter === 'All' || r.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const handleExportLBPWeAccess = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Batch No,Bank Account No,Employee Name,Disbursement Amount,Particulars\n' +
      records
        .map(
          (r) =>
            `LBP-2026-08,1234-5678-90,"${r.employeeName}",${r.netPay.toFixed(2)},"DJNRMHS Payroll ${currentPeriod.name}"`
        )
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `DJNRMHS_LBP_WeAccess_Payroll_${currentPeriod.name.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTransmittalStatus('Exported');
    if (onAddToast) {
      onAddToast(
        'success',
        'LBP WeAccess Transmittal Generated',
        'Land Bank of the Philippines direct deposit batch file downloaded successfully.'
      );
    }
  };

  const handleTransmitToBank = () => {
    setTransmittalStatus('Transmitted');
    if (onAddToast) {
      onAddToast(
        'success',
        'Disbursement Transmittal Authorized',
        `Transmitted ${formatPHP(totalNetDisbursement)} to Land Bank of the Philippines for immediate electronic crediting.`
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Finance & Disbursing Executive Center */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-lg border border-slate-700/70 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600 border-2 border-indigo-400/40 flex items-center justify-center text-white text-2xl font-bold shadow-md shadow-indigo-950/60 flex-shrink-0">
              <Landmark className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Finance & Disbursement Center
                </h1>
                <span className="bg-indigo-500/30 text-indigo-200 border border-indigo-500/40 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                  Disbursing Division
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 text-xs px-2 py-0.5 rounded-md font-mono">
                  MDS-LBP Account
                </span>
              </div>
              <p className="text-sm text-slate-300">
                Dr. Jose N. Rodriguez Memorial Hospital and Sanitarium • Tala, Caloocan City
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-400">
                <span>Officer: <strong className="text-white">{currentUser.employeeName}</strong></span>
                <span>•</span>
                <span>Period: <strong className="text-indigo-300">{currentPeriod.name}</strong></span>
                <span>•</span>
                <span>Fund Source: <strong className="text-emerald-300">GAA Regular Fund 101</strong></span>
              </div>
            </div>
          </div>

          {/* Action Hub */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button
              type="button"
              onClick={handleExportLBPWeAccess}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-indigo-950/50"
            >
              <Download className="w-4 h-4" />
              LBP WeAccess File
            </button>
            <button
              type="button"
              onClick={onOpenReviewPayroll}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl border border-slate-700 transition-colors"
            >
              <FileCheck className="w-4 h-4 text-indigo-400" />
              Audit & Approve
            </button>
          </div>
        </div>
      </div>

      {/* Finance Executive Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Net Payout */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Net Disbursement
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight mb-1">
            {formatPHP(totalNetDisbursement)}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>{records.length} Hospital Staff</span>
            <span className="text-emerald-600 font-semibold flex items-center gap-1">
              <Landmark className="w-3.5 h-3.5" /> LBP Direct
            </span>
          </div>
        </div>

        {/* Total Gross Payroll Outlay */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Gross Hospital Outlay
            </span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight mb-1">
            {formatPHP(totalGrossPay)}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>Personnel Services (PS)</span>
            <span className="text-indigo-600 font-medium">GAA Fund 101</span>
          </div>
        </div>

        {/* Total Statutory Remittances */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Statutory Remittances
            </span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight mb-1">
            {formatPHP(totalGSIS + totalPhilHealth + totalPagIbig)}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>GSIS, PhilHealth, HDMF</span>
            <span className="text-amber-600 font-medium">Due Aug 20</span>
          </div>
        </div>

        {/* Total BIR Tax Withholding */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              BIR Form 1601-C Tax
            </span>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight mb-1">
            {formatPHP(totalTaxWithheld)}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>TRAIN Law Withholding</span>
            <span className="text-rose-600 font-medium">e-FPS Ready</span>
          </div>
        </div>
      </div>

      {/* Main Layout: Bank Advice Panel & Statutory Remittance Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Bank Transmittal & Employee Disbursement Table (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* LBP Transmittal Authorization Box */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-base font-bold text-slate-900">
                    Land Bank of the Philippines Transmittal Advice
                  </h2>
                </div>
                <p className="text-xs text-slate-500">
                  Electronic Payroll Credit to DOH Tala Hospital MDS Account #1402-1092-88
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                  transmittalStatus === 'Transmitted'
                    ? 'bg-emerald-100 text-emerald-800'
                    : transmittalStatus === 'Exported'
                    ? 'bg-indigo-100 text-indigo-800'
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  Status: {transmittalStatus}
                </span>
                {transmittalStatus !== 'Transmitted' && (
                  <button
                    type="button"
                    onClick={handleTransmitToBank}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-sm transition-all"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Authorize Transmittal
                  </button>
                )}
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-3 gap-3 my-4 text-center">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Bank Records</span>
                <span className="text-base font-black text-slate-900">{records.length} Employees</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Batch Net Amount</span>
                <span className="text-base font-black text-indigo-900">{formatPHP(totalNetDisbursement)}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Verification Hash</span>
                <span className="text-xs font-mono font-bold text-slate-600 truncate block">SHA-256: 8F2A90D1...</span>
              </div>
            </div>

            {/* Search & Filter Toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search staff name or employee ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="All">All Hospital Departments</option>
                <option value="Nursing">Nursing</option>
                <option value="Medical Services">Medical Services</option>
                <option value="Pharmacy">Pharmacy</option>
                <option value="Laboratory">Laboratory</option>
                <option value="Finance">Finance</option>
                <option value="Human Resources">Human Resources</option>
              </select>
            </div>

            {/* Payroll Disbursement Table */}
            <div className="mt-4 overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Employee Name</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3 text-right">Gross Pay</th>
                    <th className="py-2.5 px-3 text-right">Deductions</th>
                    <th className="py-2.5 px-3 text-right">Net Payout</th>
                    <th className="py-2.5 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.slice(0, 7).map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        {rec.employeeName}
                        <span className="block text-[10px] text-slate-400 font-mono font-normal">
                          {rec.employeeId}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">{rec.department}</td>
                      <td className="py-2.5 px-3 text-right font-medium text-slate-800">
                        {formatPHP(rec.grossPay)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-medium text-rose-600">
                        -{formatPHP(rec.totalDeductions)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-emerald-700">
                        {formatPHP(rec.netPay)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => onViewPayslip(rec)}
                          className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                          title="View Payslip"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>Showing {Math.min(7, filteredRecords.length)} of {filteredRecords.length} records</span>
              <button
                type="button"
                onClick={onNavigateToReports}
                className="text-indigo-600 font-bold hover:underline inline-flex items-center gap-1"
              >
                View Complete General Payroll Register <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Statutory Remittance & Liquidation Panels (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Statutory Breakdown Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 mb-1">
              Statutory Remittance Schedule
            </h2>
            <p className="text-xs text-slate-500 mb-4">Mandatory Philippine Agency Remittances</p>

            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">GSIS Premium (9% / 12%)</span>
                  <span className="text-[10px] text-slate-500">Govt + Personal Share</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-extrabold text-slate-900 block">{formatPHP(totalGSIS * 2.33)}</span>
                  <span className="text-[9px] bg-indigo-100 text-indigo-800 px-1.5 py-0.2 rounded font-semibold">Ready</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">PhilHealth Premium (5%)</span>
                  <span className="text-[10px] text-slate-500">Equal Sharing Scheme</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-extrabold text-slate-900 block">{formatPHP(totalPhilHealth * 2)}</span>
                  <span className="text-[9px] bg-indigo-100 text-indigo-800 px-1.5 py-0.2 rounded font-semibold">Ready</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Pag-IBIG / HDMF Fund</span>
                  <span className="text-[10px] text-slate-500">Mandatory Monthly Savings</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-extrabold text-slate-900 block">{formatPHP(totalPagIbig * 2)}</span>
                  <span className="text-[9px] bg-indigo-100 text-indigo-800 px-1.5 py-0.2 rounded font-semibold">Ready</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">BIR Form 1601-C (TRAIN)</span>
                  <span className="text-[10px] text-slate-500">Compensation Withholding Tax</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-extrabold text-slate-900 block">{formatPHP(totalTaxWithheld)}</span>
                  <span className="text-[9px] bg-rose-100 text-rose-800 px-1.5 py-0.2 rounded font-semibold">Due 10th</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onNavigateToReports}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors text-center block"
              >
                Generate BIR 1601-C & Statutory Reports
              </button>
            </div>
          </div>

          {/* Claims Financial Audit & Liquidation */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Claims for Liquidation
                </h2>
                <p className="text-xs text-slate-500">Medical, uniform & travel expense vouchers</p>
              </div>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                4 Pending
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-800 block">Dr. Roberto Gomez, MD</span>
                  <span className="text-[10px] text-slate-400">Magna Carta Hazard Duty Allowance</span>
                </div>
                <span className="font-bold text-slate-900">₱6,250.00</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-800 block">Nurse Maria Santos, RN</span>
                  <span className="text-[10px] text-slate-400">Night Shift Meal Subsidy</span>
                </div>
                <span className="font-bold text-slate-900">₱1,850.00</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={onNavigateToClaims}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1"
              >
                Open Claims Financial Audit Module <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
