import React, { useState } from 'react';
import {
  FileText,
  Printer,
  Download,
  Filter,
  RefreshCw,
  Calendar,
  Building,
  CheckCircle,
  BarChart3,
  Table,
} from 'lucide-react';
import {
  Department,
  EmploymentStatus,
  PayrollPeriod,
  PayrollRecord,
  PayrollStatus,
} from '../types';
import { formatPHP } from '../utils/payrollCalculator';
import { HOSPITAL_INFO } from '../mockData';

interface PayrollReportsViewProps {
  periods: PayrollPeriod[];
  currentPeriod: PayrollPeriod;
  records: PayrollRecord[];
}

export type ReportType =
  | 'Payroll Summary'
  | 'Employee Payroll Report'
  | 'Gross Pay Report'
  | 'Deduction Report'
  | 'Net Pay Report'
  | 'Payroll Anomaly Report'
  | 'Payroll Approval Report';

export const PayrollReportsView: React.FC<PayrollReportsViewProps> = ({
  periods,
  currentPeriod,
  records,
}) => {
  const [selectedReportType, setSelectedReportType] =
    useState<ReportType>('Payroll Summary');
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>(
    currentPeriod.id
  );
  const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedEmployment, setSelectedEmployment] = useState<string>('All');

  // Filtered dataset for reporting
  const filteredData = records.filter((r) => {
    const matchPeriod = r.periodId === selectedPeriodId;
    const matchDept =
      selectedDepartment === 'All' || r.department === selectedDepartment;
    const matchStatus =
      selectedStatus === 'All' || r.status === selectedStatus;
    const matchEmployment =
      selectedEmployment === 'All' || r.employmentStatus === selectedEmployment;
    return matchPeriod && matchDept && matchStatus && matchEmployment;
  });

  const selectedPeriodObj =
    periods.find((p) => p.id === selectedPeriodId) || currentPeriod;

  // Totals
  const totalGross = filteredData.reduce((acc, r) => acc + r.grossPay, 0);
  const totalBasic = filteredData.reduce(
    (acc, r) => acc + r.earnings.basicPay,
    0
  );
  const totalOT = filteredData.reduce(
    (acc, r) => acc + r.earnings.overtimePay,
    0
  );
  const totalHazard = filteredData.reduce(
    (acc, r) => acc + r.earnings.hazardPay,
    0
  );
  const totalSSS = filteredData.reduce(
    (acc, r) => acc + r.deductions.sssGsis,
    0
  );
  const totalPhilHealth = filteredData.reduce(
    (acc, r) => acc + r.deductions.philHealth,
    0
  );
  const totalPagIbig = filteredData.reduce(
    (acc, r) => acc + r.deductions.pagIbig,
    0
  );
  const totalTax = filteredData.reduce(
    (acc, r) => acc + r.deductions.withholdingTax,
    0
  );
  const totalDeductions = filteredData.reduce(
    (acc, r) => acc + r.totalDeductions,
    0
  );
  const totalNet = filteredData.reduce((acc, r) => acc + r.netPay, 0);

  // Print Report Handler
  const handlePrint = () => {
    window.print();
  };

  // CSV Export simulation
  const handleExportCSV = () => {
    const headers = [
      'Employee ID',
      'Employee Name',
      'Department',
      'Position',
      'Employment Status',
      'Basic Pay',
      'Overtime Pay',
      'Hazard Pay',
      'Gross Pay',
      'SSS/GSIS',
      'PhilHealth',
      'Pag-IBIG',
      'Tax',
      'Total Deductions',
      'Net Pay',
      'Status',
    ];

    const rows = filteredData.map((r) => [
      r.employeeId,
      `"${r.employeeName}"`,
      `"${r.department}"`,
      `"${r.position}"`,
      r.employmentStatus,
      r.earnings.basicPay,
      r.earnings.overtimePay,
      r.earnings.hazardPay,
      r.grossPay,
      r.deductions.sssGsis,
      r.deductions.philHealth,
      r.deductions.pagIbig,
      r.deductions.withholdingTax,
      r.totalDeductions,
      r.netPay,
      r.status,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `${selectedReportType.replace(/\s+/g, '_')}_${selectedPeriodObj.name.replace(
        /\s+/g,
        '_'
      )}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header with Print & Export actions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              Hospital Accounting & Financial Reports
            </span>
            <span className="text-xs font-semibold text-slate-500">
              DJNRMHS Payroll System
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1">
            Payroll Reports & Audit Statements
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Generate printable registers, statutory schedules, tax withholding logs, and departmental cost analyses.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full lg:w-auto">
          <button
            id="btn-print-report"
            type="button"
            onClick={handlePrint}
            className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-300 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>

          <button
            id="btn-export-csv"
            type="button"
            onClick={handleExportCSV}
            className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 2. Filters & Report Type Selector */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Filter className="w-4 h-4 text-emerald-700" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Report Parameters & Scope
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {/* Report Type */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Report Type
            </label>
            <select
              id="select-report-type"
              value={selectedReportType}
              onChange={(e) =>
                setSelectedReportType(e.target.value as ReportType)
              }
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:ring-2 focus:ring-emerald-500 font-medium"
            >
              <option value="Payroll Summary">Payroll Summary</option>
              <option value="Employee Payroll Report">
                Employee Payroll Report
              </option>
              <option value="Gross Pay Report">Gross Pay Report</option>
              <option value="Deduction Report">Deduction Report</option>
              <option value="Net Pay Report">Net Pay Report</option>
              <option value="Payroll Anomaly Report">
                Payroll Anomaly Report
              </option>
              <option value="Payroll Approval Report">
                Payroll Approval Report
              </option>
            </select>
          </div>

          {/* Period Selector */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Payroll Period
            </label>
            <select
              id="select-report-period"
              value={selectedPeriodId}
              onChange={(e) => setSelectedPeriodId(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:ring-2 focus:ring-emerald-500 font-medium"
            >
              {periods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.status})
                </option>
              ))}
            </select>
          </div>

          {/* Department */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Department
            </label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Departments</option>
              <option value="Nursing">Nursing</option>
              <option value="Medical Services">Medical Services</option>
              <option value="Pharmacy">Pharmacy</option>
              <option value="Laboratory">Laboratory</option>
              <option value="Radiology">Radiology</option>
              <option value="Administration">Administration</option>
              <option value="Human Resources">Human Resources</option>
              <option value="Finance">Finance</option>
            </select>
          </div>

          {/* Employment Status */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Employment Type
            </label>
            <select
              value={selectedEmployment}
              onChange={(e) => setSelectedEmployment(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Statuses</option>
              <option value="Regular">Regular</option>
              <option value="Casual">Casual</option>
              <option value="Contractual">Contractual</option>
              <option value="Job Order">Job Order</option>
              <option value="Locum">Locum</option>
            </select>
          </div>

          {/* Payroll Status */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Record Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Record Statuses</option>
              <option value="For Review">For Review</option>
              <option value="Approved">Approved</option>
              <option value="Draft">Draft</option>
              <option value="Anomaly Detected">Anomaly Detected</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Rendered Report Sheet */}
      <div
        id="printable-report-section"
        className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden p-6 print:p-0 print:border-none print:shadow-none"
      >
        {/* Printable Official Header */}
        <div className="text-center pb-6 border-b border-slate-200 mb-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Republic of the Philippines • Department of Health
          </div>
          <h3 className="text-lg font-bold text-slate-900 mt-0.5">
            {HOSPITAL_INFO.name}
          </h3>
          <p className="text-xs text-slate-500">{HOSPITAL_INFO.address}</p>
          <div className="inline-block mt-3 px-4 py-1 bg-slate-100 rounded-md font-bold text-sm text-slate-800 uppercase tracking-wide border border-slate-300">
            {selectedReportType.toUpperCase()} — {selectedPeriodObj.name}
          </div>
          <div className="flex justify-center gap-6 text-xs text-slate-500 mt-2">
            <span>
              <strong>Cut-off Date:</strong> {selectedPeriodObj.cutoffDate}
            </span>
            <span>•</span>
            <span>
              <strong>Disbursement Pay Date:</strong> {selectedPeriodObj.payDate}
            </span>
            <span>•</span>
            <span>
              <strong>Generated:</strong> {new Date().toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Report Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-700 uppercase tracking-wider text-[10px] font-semibold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Emp ID</th>
                <th className="py-2.5 px-3">Employee Name</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-2">Type</th>
                <th className="py-2.5 px-3 text-right">Basic Pay</th>
                <th className="py-2.5 px-3 text-right">OT Pay</th>
                <th className="py-2.5 px-3 text-right">Hazard Pay</th>
                <th className="py-2.5 px-3 text-right font-bold">Gross Pay</th>
                <th className="py-2.5 px-3 text-right">SSS/GSIS</th>
                <th className="py-2.5 px-3 text-right">PhilHealth</th>
                <th className="py-2.5 px-3 text-right">HDMF</th>
                <th className="py-2.5 px-3 text-right">Tax (BIR)</th>
                <th className="py-2.5 px-3 text-right font-bold text-rose-700">
                  Total Ded.
                </th>
                <th className="py-2.5 px-3 text-right font-extrabold text-emerald-800">
                  Net Pay
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={14} className="py-6 text-center text-slate-500">
                    No records match the current report filters.
                  </td>
                </tr>
              ) : (
                filteredData.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                      {rec.employeeId}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {rec.employeeName}
                    </td>
                    <td className="py-2.5 px-3">{rec.department}</td>
                    <td className="py-2.5 px-2 text-[10px] text-slate-500">
                      {rec.employmentStatus}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {formatPHP(rec.earnings.basicPay)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {formatPHP(rec.earnings.overtimePay)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {formatPHP(rec.earnings.hazardPay)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                      {formatPHP(rec.grossPay)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {formatPHP(rec.deductions.sssGsis)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {formatPHP(rec.deductions.philHealth)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {formatPHP(rec.deductions.pagIbig)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {formatPHP(rec.deductions.withholdingTax)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-rose-600">
                      -{formatPHP(rec.totalDeductions)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-extrabold text-emerald-700">
                      {formatPHP(rec.netPay)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {/* Grand Totals Footer */}
            <tfoot className="bg-slate-100 text-slate-900 font-bold border-t-2 border-slate-300 text-xs">
              <tr>
                <td colSpan={4} className="py-3 px-3 uppercase text-slate-800">
                  Grand Total ({filteredData.length} Staff)
                </td>
                <td className="py-3 px-3 text-right">{formatPHP(totalBasic)}</td>
                <td className="py-3 px-3 text-right">{formatPHP(totalOT)}</td>
                <td className="py-3 px-3 text-right">{formatPHP(totalHazard)}</td>
                <td className="py-3 px-3 text-right font-extrabold text-slate-950">
                  {formatPHP(totalGross)}
                </td>
                <td className="py-3 px-3 text-right">{formatPHP(totalSSS)}</td>
                <td className="py-3 px-3 text-right">
                  {formatPHP(totalPhilHealth)}
                </td>
                <td className="py-3 px-3 text-right">{formatPHP(totalPagIbig)}</td>
                <td className="py-3 px-3 text-right">{formatPHP(totalTax)}</td>
                <td className="py-3 px-3 text-right font-bold text-rose-700">
                  -{formatPHP(totalDeductions)}
                </td>
                <td className="py-3 px-3 text-right font-black text-emerald-800 text-sm">
                  {formatPHP(totalNet)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Official Hospital Certification Footer */}
        <div className="mt-10 pt-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-center">
          <div>
            <p className="text-slate-500 mb-8">Prepared by:</p>
            <p className="font-bold text-slate-900 uppercase">
              Adelina C. Ramos, CPA
            </p>
            <p className="text-[11px] text-slate-500">HR Administrative Officer</p>
          </div>

          <div>
            <p className="text-slate-500 mb-8">Checked & Audited by:</p>
            <p className="font-bold text-slate-900 uppercase">
              Corazon P. Villanueva
            </p>
            <p className="text-[11px] text-slate-500">
              Supervising HRMO (HRMO IV)
            </p>
          </div>

          <div>
            <p className="text-slate-500 mb-8">Approved for Release:</p>
            <p className="font-bold text-slate-900 uppercase">
              Dr. Alejandro V. Morales, MD, MHA
            </p>
            <p className="text-[11px] text-slate-500">
              Medical Center Chief II / OIC
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
