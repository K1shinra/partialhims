import React from 'react';
import {
  Printer,
  Download,
  X,
  Hospital,
  ShieldCheck,
  Building2,
  Calendar,
} from 'lucide-react';
import { PayrollPeriod, PayrollRecord } from '../types';
import {
  formatPHP,
  numberToWords,
} from '../utils/payrollCalculator';
import { HOSPITAL_INFO } from '../mockData';

interface PayslipModalProps {
  record: PayrollRecord | null;
  currentPeriod: PayrollPeriod;
  onClose: () => void;
}

export const PayslipModal: React.FC<PayslipModalProps> = ({
  record,
  currentPeriod,
  onClose,
}) => {
  if (!record) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const textSlip = `
========================================================================
       DR. JOSE N. RODRIGUEZ MEMORIAL HOSPITAL AND SANITARIUM
             Tala, Caloocan City, Metro Manila, Philippines
                     OFFICIAL EMPLOYEE PAYSLIP
========================================================================
Employee Name:   ${record.employeeName}
Employee ID:     ${record.employeeId}
Department:      ${record.department}
Position:        ${record.position}
Status:          ${record.employmentStatus}
Payroll Period:  ${currentPeriod.name}
Cut-off Date:    ${currentPeriod.cutoffDate}
Disbursement:    ${currentPeriod.payDate}
------------------------------------------------------------------------
EARNINGS:
  Basic Pay (Semi-Monthly):         ${formatPHP(record.earnings.basicPay)}
  Overtime Pay (${record.earnings.overtimeHours} hrs):             ${formatPHP(record.earnings.overtimePay)}
  Holiday Pay:                      ${formatPHP(record.earnings.holidayPay)}
  Night Differential:               ${formatPHP(record.earnings.nightDifferential)}
  Hazard Pay (RA 7305 PHW):         ${formatPHP(record.earnings.hazardPay)}
  Subsistence & Laundry:            ${formatPHP(record.earnings.subsistenceLaundryAllowance)}
  Other Allowances:                 ${formatPHP(record.earnings.otherAllowances)}
  ----------------------------------------------------------------------
  TOTAL GROSS PAY:                  ${formatPHP(record.grossPay)}

DEDUCTIONS:
  SSS / GSIS Contribution:          ${formatPHP(record.deductions.sssGsis)}
  PhilHealth Contribution:          ${formatPHP(record.deductions.philHealth)}
  Pag-IBIG / HDMF:                  ${formatPHP(record.deductions.pagIbig)}
  BIR Withholding Tax (TRAIN):      ${formatPHP(record.deductions.withholdingTax)}
  Absences / Tardiness:             ${formatPHP(record.deductions.absenceTardyDeduction)}
  Provident Fund:                   ${formatPHP(record.deductions.providentFund)}
  Other Loans/Deductions:           ${formatPHP(record.deductions.loansAndOtherDeductions)}
  ----------------------------------------------------------------------
  TOTAL DEDUCTIONS:                 ${formatPHP(record.totalDeductions)}

========================================================================
NET TAKE HOME PAY:                  ${formatPHP(record.netPay)}
AMOUNT IN WORDS: ${numberToWords(record.netPay)}
========================================================================
Generated: ${new Date().toLocaleString()}
Certified Correct: DJNRMHS Accounting & Payroll Division
    `;

    const blob = new Blob([textSlip], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Payslip_${record.employeeId}_${currentPeriod.name.replace(
      /\s+/g,
      '_'
    )}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 print:p-0 print:bg-white">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full overflow-hidden print:border-none print:shadow-none print:max-w-full">
        {/* Modal Toolbar (hidden in print) */}
        <div className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <Hospital className="w-5 h-5 text-emerald-400" />
            <span className="font-bold text-sm">Official Employee Payslip</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-print-payslip-modal"
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              id="btn-download-payslip-modal"
              type="button"
              onClick={handleDownload}
              className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>

            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors ml-2"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Payslip Document Body */}
        <div className="p-6 sm:p-8 space-y-6 text-slate-800 text-xs">
          {/* Official Hospital Header */}
          <div className="text-center pb-4 border-b-2 border-slate-900 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Republic of the Philippines • Department of Health
            </div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight uppercase">
              {HOSPITAL_INFO.name}
            </h2>
            <p className="text-[11px] text-slate-500">{HOSPITAL_INFO.address}</p>
            <div className="inline-block mt-2 px-3 py-0.5 bg-slate-100 font-bold uppercase tracking-wider text-[11px] rounded text-slate-800 border border-slate-300">
              EMPLOYEE PAYROLL SLIP — {currentPeriod.name}
            </div>
          </div>

          {/* Employee Demographic Block */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Employee Name:
              </span>
              <span className="font-bold text-slate-900">
                {record.employeeName}
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Employee ID:
              </span>
              <span className="font-mono font-bold text-emerald-800">
                {record.employeeId}
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Department:
              </span>
              <span className="font-medium text-slate-800">
                {record.department}
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Designation / Position:
              </span>
              <span className="font-medium text-slate-800">
                {record.position}
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Employment Status:
              </span>
              <span className="font-medium text-slate-800">
                {record.employmentStatus}
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Disbursement Pay Date:
              </span>
              <span className="font-bold text-slate-900">
                {currentPeriod.payDate}
              </span>
            </div>
          </div>

          {/* Side-by-Side Breakdown Table */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* EARNINGS */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-slate-100 px-3.5 py-2 font-bold text-slate-800 border-b border-slate-200 flex justify-between">
                <span>EARNINGS</span>
                <span>AMOUNT (₱)</span>
              </div>
              <div className="p-3.5 space-y-2 divide-y divide-slate-100">
                <div className="flex justify-between pt-1">
                  <span>Basic Pay (Semi-Monthly)</span>
                  <span className="font-medium">
                    {formatPHP(record.earnings.basicPay)}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>
                    Overtime Pay ({record.earnings.overtimeHours} hrs)
                  </span>
                  <span className="font-medium">
                    {formatPHP(record.earnings.overtimePay)}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>Holiday Premium</span>
                  <span className="font-medium">
                    {formatPHP(record.earnings.holidayPay)}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>Night Differential</span>
                  <span className="font-medium">
                    {formatPHP(record.earnings.nightDifferential)}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>Hazard Pay (RA 7305)</span>
                  <span className="font-medium">
                    {formatPHP(record.earnings.hazardPay)}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>Subsistence & Laundry</span>
                  <span className="font-medium">
                    {formatPHP(record.earnings.subsistenceLaundryAllowance)}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>Other Allowances</span>
                  <span className="font-medium">
                    {formatPHP(record.earnings.otherAllowances)}
                  </span>
                </div>
              </div>
              <div className="bg-slate-50 px-3.5 py-2.5 border-t border-slate-200 font-bold flex justify-between text-slate-900">
                <span>GROSS PAY:</span>
                <span className="text-sm font-extrabold">
                  {formatPHP(record.grossPay)}
                </span>
              </div>
            </div>

            {/* DEDUCTIONS */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-slate-100 px-3.5 py-2 font-bold text-slate-800 border-b border-slate-200 flex justify-between">
                <span>DEDUCTIONS</span>
                <span>AMOUNT (₱)</span>
              </div>
              <div className="p-3.5 space-y-2 divide-y divide-slate-100">
                <div className="flex justify-between pt-1">
                  <span>SSS / GSIS Contribution</span>
                  <span className="font-medium text-rose-700">
                    {formatPHP(record.deductions.sssGsis)}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>PhilHealth Premium</span>
                  <span className="font-medium text-rose-700">
                    {formatPHP(record.deductions.philHealth)}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>Pag-IBIG / HDMF Contribution</span>
                  <span className="font-medium text-rose-700">
                    {formatPHP(record.deductions.pagIbig)}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>Withholding Tax (TRAIN Law)</span>
                  <span className="font-medium text-rose-700">
                    {formatPHP(record.deductions.withholdingTax)}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>Absences / Tardiness</span>
                  <span className="font-medium text-rose-700">
                    {formatPHP(record.deductions.absenceTardyDeduction)}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>Provident / Mutual Fund</span>
                  <span className="font-medium text-rose-700">
                    {formatPHP(record.deductions.providentFund)}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>Other Loans / Deductions</span>
                  <span className="font-medium text-rose-700">
                    {formatPHP(record.deductions.loansAndOtherDeductions)}
                  </span>
                </div>
              </div>
              <div className="bg-slate-50 px-3.5 py-2.5 border-t border-slate-200 font-bold flex justify-between text-slate-900">
                <span>TOTAL DEDUCTIONS:</span>
                <span className="text-sm font-extrabold text-rose-600">
                  -{formatPHP(record.totalDeductions)}
                </span>
              </div>
            </div>
          </div>

          {/* NET TAKE HOME PAY BOX */}
          <div className="p-4 bg-emerald-50 border-2 border-emerald-600 rounded-xl space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-emerald-900">
                NET TAKE-HOME PAY:
              </span>
              <span className="text-2xl font-black text-emerald-800">
                {formatPHP(record.netPay)}
              </span>
            </div>
            <div className="text-[11px] text-slate-600 italic">
              <strong>Amount in words:</strong> {numberToWords(record.netPay)}
            </div>
          </div>

          {/* Signatures Footer */}
          <div className="pt-6 border-t border-slate-200 grid grid-cols-2 gap-8 text-center text-xs">
            <div>
              <p className="text-slate-400 mb-6 text-[10px] uppercase">
                Prepared & Certified Correct:
              </p>
              <p className="font-bold text-slate-900 uppercase">
                Adelina C. Ramos, CPA
              </p>
              <p className="text-[10px] text-slate-500">
                Supervising HRMO / Payroll Officer
              </p>
            </div>
            <div>
              <p className="text-slate-400 mb-6 text-[10px] uppercase">
                Employee Acknowledgement:
              </p>
              <div className="w-3/4 mx-auto border-b border-slate-400 mb-1" />
              <p className="font-bold text-slate-900 uppercase">
                {record.employeeName}
              </p>
              <p className="text-[10px] text-slate-500">Employee Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
