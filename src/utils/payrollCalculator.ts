import { DeductionsBreakdown, EarningsBreakdown, PayrollRecord } from '../types';

/**
 * Calculates Gross Pay
 * Gross Pay = Basic Pay + Overtime Pay + Holiday Pay + Night Differential + Hazard Pay + Subsistence & Laundry + Other Allowances
 */
export function calculateGrossPay(earnings: EarningsBreakdown): number {
  const sum =
    (earnings.basicPay || 0) +
    (earnings.overtimePay || 0) +
    (earnings.holidayPay || 0) +
    (earnings.nightDifferential || 0) +
    (earnings.hazardPay || 0) +
    (earnings.subsistenceLaundryAllowance || 0) +
    (earnings.otherAllowances || 0);
  return Math.round(sum * 100) / 100;
}

/**
 * Calculates Total Deductions
 * Total Deductions = SSS/GSIS + PhilHealth + Pag-IBIG + Withholding Tax + Absences/Tardiness + Provident Fund + Loans/Other
 */
export function calculateTotalDeductions(deductions: DeductionsBreakdown): number {
  const sum =
    (deductions.sssGsis || 0) +
    (deductions.philHealth || 0) +
    (deductions.pagIbig || 0) +
    (deductions.withholdingTax || 0) +
    (deductions.absenceTardyDeduction || 0) +
    (deductions.providentFund || 0) +
    (deductions.loansAndOtherDeductions || 0);
  return Math.round(sum * 100) / 100;
}

/**
 * Net Pay = Gross Pay - Total Deductions
 */
export function calculateNetPay(grossPay: number, totalDeductions: number): number {
  const net = grossPay - totalDeductions;
  return Math.max(0, Math.round(net * 100) / 100);
}

/**
 * Auto-estimate Philippine Statutory Deductions based on semi-monthly basic pay
 */
export function estimatePhilippineDeductions(
  semiMonthlyBasic: number,
  monthlySalary: number
): DeductionsBreakdown {
  // Monthly equivalent
  const mSalary = monthlySalary || semiMonthlyBasic * 2;

  // 1. SSS / GSIS Employee Share (~4.5% semi-monthly or capped bracket)
  let sssGsis = Math.min(1350, Math.round(mSalary * 0.045 * 0.5));
  if (sssGsis < 200) sssGsis = 200;

  // 2. PhilHealth (5% annual rate, 2.5% employee share; split semi-monthly)
  // Monthly cap usually ₱5,000 (₱2,500 employee share per month => ₱1,250 per cutoff)
  let philHealth = Math.round(mSalary * 0.025 * 0.5);
  if (philHealth > 1250) philHealth = 1250;
  if (philHealth < 250) philHealth = 250;

  // 3. Pag-IBIG (HDMF standard employee share ₱100 to ₱200 per semi-monthly cutoff)
  const pagIbig = 100;

  // 4. BIR Withholding Tax (TRAIN Law Semi-Monthly brackets)
  // Taxable base = semiMonthlyBasic - statutories
  const taxableBase = Math.max(0, semiMonthlyBasic - (sssGsis + philHealth + pagIbig));
  let withholdingTax = 0;

  if (taxableBase <= 10417) {
    withholdingTax = 0;
  } else if (taxableBase <= 16666) {
    withholdingTax = (taxableBase - 10417) * 0.15;
  } else if (taxableBase <= 33333) {
    withholdingTax = 937.5 + (taxableBase - 16667) * 0.2;
  } else if (taxableBase <= 83333) {
    withholdingTax = 4270.83 + (taxableBase - 33333) * 0.25;
  } else if (taxableBase <= 333333) {
    withholdingTax = 16770.83 + (taxableBase - 83333) * 0.3;
  } else {
    withholdingTax = 91770.83 + (taxableBase - 333333) * 0.35;
  }

  withholdingTax = Math.round(withholdingTax * 100) / 100;

  return {
    sssGsis,
    philHealth,
    pagIbig,
    withholdingTax,
    absenceTardyDeduction: 0,
    providentFund: Math.round(semiMonthlyBasic * 0.01),
    loansAndOtherDeductions: 0,
  };
}

/**
 * Format currency to Philippine Peso (PHP / ₱)
 */
export function formatPHP(amount: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

/**
 * Convert number to English words for official Hospital payslip receipt
 */
export function numberToWords(amount: number): string {
  if (amount === 0) return 'Zero Pesos Only';

  const units = [
    '',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tens = [
    '',
    '',
    'Twenty',
    'Thirty',
    'Forty',
    'Fifty',
    'Sixty',
    'Seventy',
    'Eighty',
    'Ninety',
  ];

  function convertHundreds(n: number): string {
    let str = '';
    if (n >= 100) {
      str += units[Math.floor(n / 100)] + ' Hundred ';
      n %= 100;
    }
    if (n >= 20) {
      str += tens[Math.floor(n / 10)] + ' ';
      n %= 10;
    }
    if (n > 0) {
      str += units[n] + ' ';
    }
    return str.trim();
  }

  const integerPart = Math.floor(amount);
  const cents = Math.round((amount - integerPart) * 100);

  let result = '';
  const millions = Math.floor(integerPart / 1000000);
  const thousands = Math.floor((integerPart % 1000000) / 1000);
  const remainder = integerPart % 1000;

  if (millions > 0) {
    result += convertHundreds(millions) + ' Million ';
  }
  if (thousands > 0) {
    result += convertHundreds(thousands) + ' Thousand ';
  }
  if (remainder > 0) {
    result += convertHundreds(remainder);
  }

  result = result.trim() + ' Pesos';
  if (cents > 0) {
    result += ` and ${cents}/100`;
  } else {
    result += ' and 00/100';
  }

  return result;
}

export interface ValidationResult {
  isValid: boolean;
  messages: Array<{
    type: 'success' | 'warning' | 'error';
    text: string;
  }>;
}

export function validatePayrollRecord(record: Partial<PayrollRecord>): ValidationResult {
  const messages: Array<{ type: 'success' | 'warning' | 'error'; text: string }> = [];

  if (!record.employeeId || !record.employeeName) {
    messages.push({
      type: 'error',
      text: 'Missing employee identification or name.',
    });
  }

  if (!record.earnings?.basicPay || record.earnings.basicPay <= 0) {
    messages.push({
      type: 'error',
      text: 'Basic salary information is missing or zero.',
    });
  }

  if (record.grossPay !== undefined && record.grossPay < 0) {
    messages.push({
      type: 'error',
      text: 'Invalid negative Gross Pay detected.',
    });
  }

  if (record.netPay !== undefined && record.netPay < 0) {
    messages.push({
      type: 'error',
      text: 'Net Pay cannot be negative. Deductions exceed total gross earnings.',
    });
  }

  // Warning checks
  if (
    record.earnings?.overtimeHours &&
    record.earnings.overtimeHours > 35 &&
    (!record.earnings.overtimePay || record.earnings.overtimePay === 0)
  ) {
    messages.push({
      type: 'warning',
      text: 'Significant overtime logged (35+ hrs) but Overtime Pay is ₱0.00.',
    });
  }

  if (
    record.deductions?.withholdingTax === 0 &&
    (record.grossPay || 0) > 25000
  ) {
    messages.push({
      type: 'warning',
      text: 'High gross salary with ₱0.00 withholding tax. Please verify TRAIN exemptions.',
    });
  }

  if (
    !record.deductions?.philHealth ||
    record.deductions.philHealth <= 0
  ) {
    messages.push({
      type: 'warning',
      text: 'Missing PhilHealth statutory contribution.',
    });
  }

  const hasError = messages.some((m) => m.type === 'error');
  if (messages.length === 0) {
    messages.push({
      type: 'success',
      text: '✓ Payroll computation and information verified complete.',
    });
  }

  return {
    isValid: !hasError,
    messages,
  };
}
