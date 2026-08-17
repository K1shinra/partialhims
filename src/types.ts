export type Department =
  | 'Nursing'
  | 'Medical Services'
  | 'Pharmacy'
  | 'Laboratory'
  | 'Radiology'
  | 'Administration'
  | 'Human Resources'
  | 'Finance';

export type EmploymentStatus =
  | 'Regular'
  | 'Casual'
  | 'Contractual'
  | 'Job Order'
  | 'Locum';

export type PayrollStatus =
  | 'Draft'
  | 'Pending'
  | 'Processing'
  | 'For Review'
  | 'Approved'
  | 'Rejected'
  | 'Completed'
  | 'Anomaly Detected';

export type AnomalyType =
  | 'Duplicate Payroll'
  | 'Unusual Overtime'
  | 'Possible Computation Error'
  | 'Unusual Deduction'
  | 'Unexpected Salary Difference'
  | 'Missing Statutory Deduction';

export type AnomalySeverity = 'Low' | 'Medium' | 'High';

export type AnomalyReviewStatus =
  | 'Pending'
  | 'Under Review'
  | 'Reviewed'
  | 'Resolved';

export interface EarningsBreakdown {
  basicPay: number;
  overtimeHours: number;
  overtimePay: number;
  holidayPay: number;
  nightDifferential: number;
  hazardPay: number; // Public Health Worker Magna Carta (RA 7305)
  subsistenceLaundryAllowance: number;
  otherAllowances: number;
}

export interface DeductionsBreakdown {
  sssGsis: number; // SSS or GSIS contribution
  philHealth: number; // PhilHealth contribution
  pagIbig: number; // Pag-IBIG / HDMF
  withholdingTax: number; // BIR Withholding Tax
  absenceTardyDeduction: number;
  providentFund: number;
  loansAndOtherDeductions: number;
}

export interface Employee {
  id: string; // e.g., 'EMP-001'
  name: string;
  department: Department;
  position: string;
  employmentStatus: EmploymentStatus;
  monthlySalary: number;
  dailyRate: number;
  hourlyRate: number;
  taxStatus: string;
  tinNumber: string;
  philhealthNumber: string;
  pagIbigNumber: string;
  sssNumber: string;
  bankAccountNumber: string;
  avatarUrl?: string;
}

export interface PayrollRecord {
  id: string;
  periodId: string;
  employeeId: string;
  employeeName: string;
  department: Department;
  position: string;
  employmentStatus: EmploymentStatus;
  earnings: EarningsBreakdown;
  grossPay: number;
  deductions: DeductionsBreakdown;
  totalDeductions: number;
  netPay: number;
  status: PayrollStatus;
  computedAt: string;
  computedBy: string;
  notes?: string;
  hasAnomaly: boolean;
  anomalyId?: string;
}

export interface PayrollPeriod {
  id: string; // e.g. 'PP-2026-08A'
  name: string; // 'August 1–15, 2026'
  startDate: string;
  endDate: string;
  cutoffDate: string;
  payDate: string;
  status: PayrollStatus;
  totalEmployees: number;
  totalGrossPay: number;
  totalDeductions: number;
  totalNetPay: number;
  anomaliesCount: number;
}

export interface AnomalyRecord {
  id: string;
  payrollRecordId: string;
  employeeId: string;
  employeeName: string;
  department: Department;
  position: string;
  periodId: string;
  periodName: string;
  anomalyType: AnomalyType;
  detectedValue: string;
  expectedValue: string;
  severity: AnomalySeverity;
  description: string;
  aiRecommendation: string;
  reviewStatus: AnomalyReviewStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  resolutionNotes?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: 'info' | 'warning' | 'success' | 'alert';
}

export interface ReviewChecklist {
  dataValidated: boolean;
  recordsVerified: boolean;
  calculationsReviewed: boolean;
  deductionsReviewed: boolean;
  anomaliesReviewed: boolean;
}

export type ActiveView =
  | 'dashboard'
  | 'payroll'
  | 'compensation'
  | 'claims'
  | 'benefits'
  | 'analytics'
  | 'anomalies'
  | 'profile'
  | 'settings'
  | 'period-management'
  | 'computation'
  | 'review'
  | 'reports'
  | 'compensation-planning'
  | 'claims-reimbursement'
  | 'hmo-benefits'
  | 'hr-analytics'
  | 'system-settings';

// ==========================================
// MODULE 2: COMPENSATION PLANNING & MANAGEMENT TYPES
// ==========================================
export interface SalaryGradeRow {
  grade: number; // e.g. SG 1 to SG 33
  step1: number;
  step2: number;
  step3: number;
  step4: number;
  step5: number;
  step6: number;
  step7: number;
  step8: number;
  positions: string[];
}

export type AllowanceCategory =
  | 'Regular Allowance'
  | 'Position-related Allowance'
  | 'Authorized Hospital Allowance'
  | 'Other Approved Allowance';

export interface EmployeeAllowance {
  id: string;
  employeeId: string;
  employeeName: string;
  department: Department;
  allowanceName: string;
  category: AllowanceCategory;
  amount: number;
  frequency: 'Monthly' | 'Semi-Monthly' | 'Quarterly' | 'Annual';
  effectiveDate: string;
  status: 'Active' | 'Suspended' | 'Pending';
  legalBasis: string;
  notes?: string;
}

export interface EmployeeIncentive {
  id: string;
  incentiveName: string;
  employeeId?: string;
  employeeName?: string;
  department?: Department;
  targetBeneficiaries: string;
  amount: number;
  frequency: 'Monthly' | 'Semi-Monthly' | 'Annual' | 'One-Time';
  effectiveDate: string;
  status: 'Active' | 'Scheduled' | 'Disbursed' | 'Pending Review';
  legalBasis: string;
  notes?: string;
}

export type CompensationChangeReason =
  | 'Step Increase'
  | 'Promotion'
  | 'Position Change'
  | 'Salary Adjustment'
  | 'Other Authorized Change';

export interface CompensationHistoryRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: Department;
  position: string;
  effectiveDate: string;
  previousSalaryGrade: number;
  previousStep: number;
  previousBasicSalary: number;
  newSalaryGrade: number;
  newStep: number;
  newBasicSalary: number;
  reason: CompensationChangeReason;
  referenceDoc?: string;
  updatedBy: string;
  updatedAt: string;
  notes?: string;
}

export interface EmployeeCompensationRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: Department;
  position: string;
  employmentStatus: EmploymentStatus;
  salaryGrade: number;
  salaryStep: number;
  basicSalary: number;
  effectiveDate: string;
  status: 'Active' | 'Under Review' | 'Pending Effectivity';
  allowanceIds: string[];
  incentiveIds: string[];
  notes?: string;
}

export interface CompensationProposal {
  id: string;
  employeeId: string;
  employeeName: string;
  department: Department;
  position: string;
  currentSalaryGrade: number;
  currentStep: number;
  currentSalary: number;
  proposedSalaryGrade: number;
  proposedStep: number;
  proposedSalary: number;
  reason: 'Length of Service' | 'Meritorious Performance' | 'DBM SSL Tranche Update' | 'Promotion';
  effectiveDate: string;
  status: 'Pending HR Review' | 'Approved by Medical Center Chief' | 'Endorsed to DBM' | 'Implemented';
  hazardPayPercent: number; // Magna Carta RA 7305 (e.g. 25% for high risk)
  subsistenceAllowance: number;
  laundryAllowance: number;
  longevityPay: number;
}

// ==========================================
// MODULE 3: CLAIMS & REIMBURSEMENT TYPES
// ==========================================
export type ClaimType =
  | 'Medical Expense'
  | 'Hospital-related Benefit Claim'
  | 'Training / CME Expense'
  | 'Official Travel Expense'
  | 'Other Authorized Expense';

// Backwards compatibility alias
export type ClaimCategory = ClaimType | string;

export type ClaimStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Approved'
  | 'Returned'
  | 'Reimbursement Processing'
  | 'Reimbursed'
  | 'Rejected'
  | 'Auditing Review'
  | 'Approved for Disbursement'
  | 'Cheque / LBP Credit Issued'
  | 'Rejected / Incomplete Docs';

export interface SupportingDocument {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: string; // e.g. "1.4 MB", "420 KB"
  uploadedAt: string;
  documentType?: string; // e.g. "Official Receipt", "Invoice", "Certificate", "Travel Order", "Other Supporting File"
}

export interface ClaimHistoryEntry {
  id: string;
  timestamp: string;
  action: string;
  status: ClaimStatus;
  user: string;
  notes?: string;
}

export interface HospitalClaim {
  id: string; // e.g. 'CLM-2026-001'
  employeeId: string;
  employeeName: string;
  department: Department | string;
  position: string;
  claimType: ClaimType;
  expenseDate: string;
  amount: number; // original submitted amount (> 0)
  description: string;
  supportingDocuments: SupportingDocument[];
  status: ClaimStatus;
  dateSubmitted?: string;
  dateCreated?: string;

  // Approval Information
  approvedBy?: string;
  approvedDate?: string;
  approvedAmount?: number; // separated from submitted amount

  // Review / Return / Reject Information
  reviewedBy?: string;
  reviewDate?: string;
  returnReason?: string;
  rejectionReason?: string;
  reviewNotes?: string;

  // Reimbursement Processing Information
  reimbursementDate?: string;
  reimbursementReference?: string; // e.g. LDDAP-ADA-2026-08-019, Check #401928, DV-2026-08-041
  reimbursedAmount?: number;
  disbursedBy?: string;

  // History & Audit Log
  history: ClaimHistoryEntry[];

  // Optional payroll connection
  payrollIncluded?: boolean;
  payrollPeriodId?: string;

  // Legacy compatibility fields
  claimantId?: string;
  claimantName?: string;
  category?: ClaimCategory;
  orInvoiceNumber?: string;
  filingDate?: string;
  disbursementVoucherNo?: string;
  auditNotes?: string;
}

// ==========================================
// MODULE 4: HMO & BENEFITS ADMIN TYPES
// ==========================================
export type HmoTier = 'Executive Gold' | 'Clinical Comprehensive' | 'General Hospital Care';

export interface DependentInfo {
  id: string;
  fullName: string;
  relationship: 'Spouse' | 'Child' | 'Parent';
  birthDate: string;
  philhealthNo?: string;
}

export interface EmployeeBenefitEnrollment {
  id: string;
  employeeId: string;
  employeeName: string;
  department: Department;
  position: string;
  hmoTier: HmoTier;
  hmoCardNumber: string;
  maximumBenefitLimit: number; // e.g. 250,000
  utilizedAmount: number;
  dependents: DependentInfo[];
  inHousePrivilegeStatus: 'Active' | 'Under Review'; // 50% Lab & Free Consultation at Tala
  gsisMbpStatus: 'Active Enrolled' | 'Not Eligible';
  pagIbigHousingLoanActive: boolean;
  apeStatus: 'Completed (Fit to Work)' | 'Scheduled' | 'Pending Chest X-Ray / TB screening';
  lastApeDate?: string;
}

// ==========================================
// SYSTEM SETTINGS & AUDIT TYPES
// ==========================================
export interface HospitalSystemSettings {
  hospitalName: string;
  facilityCode: string;
  hospitalLevel: string;
  address: string;
  tinNumber: string;
  lbpDisbursingAccount: string;
  philhealthAccreditation: string;
  // Statutory Rates
  philhealthRatePercent: number; // 5.0%
  philhealthSalaryFloor: number; // 10,000
  philhealthSalaryCap: number; // 100,000
  pagIbigMonthlyStandard: number; // 200
  gsisEmployeeRate: number; // 9%
  gsisEmployerRate: number; // 12%
  // Magna Carta Health Worker Rates (RA 7305)
  hazardHighRiskRate: number; // 25%
  hazardMedRiskRate: number; // 15%
  hazardLowRiskRate: number; // 10%
  subsistenceDailyRate: number; // 50
  laundryMonthlyRate: number; // 150
  nightDiffRate: number; // 10%
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  details: string;
  severity: 'info' | 'warning' | 'alert' | 'success';
}

// ==========================================
// AUTHENTICATION & ROLE-BASED ACCESS TYPES
// ==========================================
export type UserRole =
  | 'HR Administrator'
  | 'HR Staff'
  | 'Finance Officer'
  | 'Hospital Employee';

export interface AuthUser {
  username: string;
  role: UserRole;
  employeeName: string;
  employeeId: string;
  title: string;
  department: string;
  email: string;
  avatarUrl?: string;
  lastLogin?: string;
}

export interface DemoAccount {
  username: string;
  password: string;
  role: UserRole;
  employeeName: string;
  employeeId: string;
  title: string;
  department: string;
  description: string;
  accessibleViews: ActiveView[];
}


