import React, { useState } from 'react';
import {
  AuthUser,
  Department,
  Employee,
  EmploymentStatus,
  SalaryGradeRow,
  EmployeeAllowance,
  EmployeeIncentive,
  CompensationHistoryRecord,
  CompensationChangeReason,
} from '../types';
import {
  MOCK_EMPLOYEES,
  MOCK_SALARY_GRADE_TABLE,
  MOCK_EMPLOYEE_ALLOWANCES,
  MOCK_EMPLOYEE_INCENTIVES,
  MOCK_COMPENSATION_HISTORY,
  HOSPITAL_INFO,
} from '../mockData';

interface CompensationModuleViewProps {
  currentUser: AuthUser | null;
  onAddToast?: (type: 'success' | 'warning' | 'error' | 'info', title: string, message: string) => void;
  employees?: Employee[];
  onUpdateEmployee?: (updatedEmployee: Employee) => void;
}

export const CompensationModuleView: React.FC<CompensationModuleViewProps> = ({
  currentUser,
  onAddToast,
  employees = MOCK_EMPLOYEES,
  onUpdateEmployee,
}) => {
  // Active Top-Level Tab
  const [activeTab, setActiveTab] = useState<
    'employee-compensation' | 'salary-grade-step' | 'allowances-incentives' | 'compensation-history'
  >('employee-compensation');

  // Sub-tab for Allowances & Incentives
  const [allowanceSubTab, setAllowanceSubTab] = useState<'allowances' | 'incentives'>('allowances');

  // Local state for interactive data
  const [employeeList, setEmployeeList] = useState<Employee[]>(employees);
  const [allowanceList, setAllowanceList] = useState<EmployeeAllowance[]>(MOCK_EMPLOYEE_ALLOWANCES);
  const [incentiveList, setIncentiveList] = useState<EmployeeIncentive[]>(MOCK_EMPLOYEE_INCENTIVES);
  const [historyList, setHistoryList] = useState<CompensationHistoryRecord[]>(MOCK_COMPENSATION_HISTORY);

  // Selected Employee for Compensation Profile View
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);

  // Employee Table Filters & Search
  const [empSearch, setEmpSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Salary Grade Matrix Filter & Rate Inspector
  const [matrixSearch, setMatrixSearch] = useState('');
  const [inspectorSG, setInspectorSG] = useState<number>(15);
  const [inspectorStep, setInspectorStep] = useState<number>(1);

  // Compensation History Filters
  const [historySearch, setHistorySearch] = useState('');
  const [historyReasonFilter, setHistoryReasonFilter] = useState<string>('All');

  // Edit Compensation Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [editSG, setEditSG] = useState<number>(15);
  const [editStep, setEditStep] = useState<number>(1);
  const [editPosition, setEditPosition] = useState<string>('');
  const [editBasicSalary, setEditBasicSalary] = useState<number>(36619);
  const [editEffectiveDate, setEditEffectiveDate] = useState<string>('2026-09-01');
  const [editReason, setEditReason] = useState<CompensationChangeReason>('Step Increase');
  const [editReferenceDoc, setEditReferenceDoc] = useState<string>('NOSI-2026-092');
  const [editNotes, setEditNotes] = useState<string>('');
  const [editValidationError, setEditValidationError] = useState<string | null>(null);
  const [showConfirmSave, setShowConfirmSave] = useState(false);

  // Add Allowance Modal State
  const [showAddAllowanceModal, setShowAddAllowanceModal] = useState(false);
  const [newAlwEmpId, setNewAlwEmpId] = useState<string>(employeeList[0]?.id || '');
  const [newAlwName, setNewAlwName] = useState<string>('Magna Carta Hazard Allowance (High Risk)');
  const [newAlwCategory, setNewAlwCategory] = useState<
    'Regular Allowance' | 'Position-related Allowance' | 'Authorized Hospital Allowance' | 'Other Approved Allowance'
  >('Authorized Hospital Allowance');
  const [newAlwAmount, setNewAlwAmount] = useState<number>(5000);
  const [newAlwFrequency, setNewAlwFrequency] = useState<'Monthly' | 'Semi-Monthly' | 'Quarterly' | 'Annual'>('Monthly');
  const [newAlwEffectiveDate, setNewAlwEffectiveDate] = useState<string>('2026-09-01');
  const [newAlwLegalBasis, setNewAlwLegalBasis] = useState<string>('RA 7305 Magna Carta for Public Health Workers');
  const [newAlwNotes, setNewAlwNotes] = useState<string>('');

  // Add Incentive Modal State
  const [showAddIncentiveModal, setShowAddIncentiveModal] = useState(false);
  const [newIncName, setNewIncName] = useState<string>('PhilHealth Duty Share Subsidy');
  const [newIncEmpId, setNewIncEmpId] = useState<string>('All');
  const [newIncBeneficiaries, setNewIncBeneficiaries] = useState<string>('Clinical Duty Medical & Nursing Personnel');
  const [newIncAmount, setNewIncAmount] = useState<number>(3000);
  const [newIncFrequency, setNewIncFrequency] = useState<'Monthly' | 'Semi-Monthly' | 'Annual' | 'One-Time'>('Monthly');
  const [newIncEffectiveDate, setNewIncEffectiveDate] = useState<string>('2026-09-01');
  const [newIncLegalBasis, setNewIncLegalBasis] = useState<string>('RA 11223 Universal Health Care Trust Fund');
  const [newIncNotes, setNewIncNotes] = useState<string>('');

  // Role permissions
  const isFinance = currentUser?.role === 'Finance Officer';
  const isEmployee = currentUser?.role === 'Hospital Employee';
  const canEdit = currentUser?.role === 'HR Administrator' || currentUser?.role === 'HR Staff';

  // Currency Formatter
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);
  };

  // Helper: Estimate SG & Step based on monthly salary and position
  const getEmployeeSalaryGradeInfo = (emp: Employee) => {
    // Find closest SG in table
    for (const row of MOCK_SALARY_GRADE_TABLE) {
      for (let s = 1; s <= 8; s++) {
        const stepVal = (row as any)[`step${s}`];
        if (Math.abs(stepVal - emp.monthlySalary) < 200) {
          return { grade: row.grade, step: s, standardAmount: stepVal };
        }
      }
    }
    // Default fallback based on salary level
    if (emp.monthlySalary >= 90000) return { grade: 24, step: 1, standardAmount: 90078 };
    if (emp.monthlySalary >= 80000) return { grade: 23, step: 2, standardAmount: 81010 };
    if (emp.monthlySalary >= 60000) return { grade: 21, step: 2, standardAmount: 64800 };
    if (emp.monthlySalary >= 43000) return { grade: 17, step: 2, standardAmount: 43550 };
    if (emp.monthlySalary >= 34000) return { grade: 15, step: 1, standardAmount: 36619 };
    if (emp.monthlySalary >= 26000) return { grade: 11, step: 1, standardAmount: 27000 };
    return { grade: 10, step: 1, standardAmount: 23176 };
  };

  // Helper: Get employee allowances subtotal
  const getEmployeeAllowances = (empId: string) => {
    return allowanceList.filter((a) => a.employeeId === empId && a.status === 'Active');
  };

  const getEmployeeAllowancesTotal = (empId: string) => {
    const alws = getEmployeeAllowances(empId);
    return alws.reduce((sum, item) => sum + item.amount, 0);
  };

  // Helper: Get employee incentives subtotal
  const getEmployeeIncentives = (empId: string) => {
    return incentiveList.filter(
      (inc) => (inc.employeeId === empId || !inc.employeeId) && inc.status === 'Active'
    );
  };

  const getEmployeeIncentivesTotal = (empId: string) => {
    const incs = getEmployeeIncentives(empId);
    return incs.reduce((sum, item) => sum + item.amount, 0);
  };

  // Helper: Lookup basic salary from SG & Step in salary grade table
  const lookupSalaryGradeAmount = (grade: number, step: number): number => {
    const row = MOCK_SALARY_GRADE_TABLE.find((r) => r.grade === grade);
    if (!row) return 30000;
    const stepKey = `step${step}` as keyof SalaryGradeRow;
    return (row[stepKey] as number) || row.step1;
  };

  // Filtered employees
  const filteredEmployees = employeeList.filter((emp) => {
    const matchesSearch =
      emp.name.toLowerCase().includes(empSearch.toLowerCase()) ||
      emp.id.toLowerCase().includes(empSearch.toLowerCase()) ||
      emp.position.toLowerCase().includes(empSearch.toLowerCase());
    const matchesDept = deptFilter === 'All' || emp.department === deptFilter;
    const matchesStatus = statusFilter === 'All' || emp.employmentStatus === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  // Selected Employee Object for Profile View
  const selectedEmployee = employeeList.find((e) => e.id === selectedEmployeeId);

  // Inspector rates calculation
  const inspectorAmount = lookupSalaryGradeAmount(inspectorSG, inspectorStep);
  const inspectorSemiMonthly = inspectorAmount / 2;
  const inspectorDaily = inspectorAmount / 22;
  const inspectorHourly = inspectorDaily / 8;

  // Open Edit Modal for Employee
  const handleOpenEditModal = (emp: Employee) => {
    if (!canEdit) {
      if (onAddToast) {
        onAddToast('warning', 'Access Restricted', 'Finance Officer role has view-only access to compensation records.');
      }
      return;
    }
    const sgInfo = getEmployeeSalaryGradeInfo(emp);
    setEditingEmp(emp);
    setEditSG(sgInfo.grade);
    setEditStep(sgInfo.step);
    setEditPosition(emp.position);
    setEditBasicSalary(emp.monthlySalary || sgInfo.standardAmount);
    setEditEffectiveDate('2026-09-01');
    setEditReason('Step Increase');
    setEditReferenceDoc(`NOSI-2026-${String(Math.floor(Math.random() * 800 + 100))}`);
    setEditNotes('');
    setEditValidationError(null);
    setShowConfirmSave(false);
    setShowEditModal(true);
  };

  // When SG or Step changes in modal, auto-update the suggested basic salary
  const handleEditSGChange = (newSG: number) => {
    setEditSG(newSG);
    const suggested = lookupSalaryGradeAmount(newSG, editStep);
    setEditBasicSalary(suggested);
  };

  const handleEditStepChange = (newStep: number) => {
    setEditStep(newStep);
    const suggested = lookupSalaryGradeAmount(editSG, newStep);
    setEditBasicSalary(suggested);
  };

  // Submit Compensation Edit
  const handleSaveCompensation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmp) return;

    // Validation
    if (!editEffectiveDate) {
      setEditValidationError('Please select a valid effective date for the compensation adjustment.');
      return;
    }
    if (editBasicSalary <= 0 || isNaN(editBasicSalary)) {
      setEditValidationError('Basic salary must be a positive number.');
      return;
    }
    if (!editPosition.trim()) {
      setEditValidationError('Position title cannot be empty.');
      return;
    }

    if (!showConfirmSave) {
      setShowConfirmSave(true);
      return;
    }

    const previousSalary = editingEmp.monthlySalary;
    const previousSGInfo = getEmployeeSalaryGradeInfo(editingEmp);

    // Calculate new daily and hourly rates based on 22 working days / 8 hours
    const newDaily = +(editBasicSalary / 22).toFixed(2);
    const newHourly = +(newDaily / 8).toFixed(2);

    const updatedEmployee: Employee = {
      ...editingEmp,
      position: editPosition.trim(),
      monthlySalary: editBasicSalary,
      dailyRate: newDaily,
      hourlyRate: newHourly,
    };

    // Update in local state
    setEmployeeList((prev) => prev.map((e) => (e.id === updatedEmployee.id ? updatedEmployee : e)));

    // Propagate up if callback provided
    if (onUpdateEmployee) {
      onUpdateEmployee(updatedEmployee);
    }

    // Create Compensation History Record
    const newHistoryRecord: CompensationHistoryRecord = {
      id: `CHIST-2026-${String(historyList.length + 1).padStart(3, '0')}`,
      employeeId: updatedEmployee.id,
      employeeName: updatedEmployee.name,
      department: updatedEmployee.department,
      position: updatedEmployee.position,
      effectiveDate: editEffectiveDate,
      previousSalaryGrade: previousSGInfo.grade,
      previousStep: previousSGInfo.step,
      previousBasicSalary: previousSalary,
      newSalaryGrade: editSG,
      newStep: editStep,
      newBasicSalary: editBasicSalary,
      reason: editReason,
      referenceDoc: editReferenceDoc,
      updatedBy: `${currentUser?.employeeName || 'HR Admin'} (${currentUser?.role || 'HR'})`,
      updatedAt: new Date().toLocaleString([], {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      notes: editNotes.trim() || `Compensation adjusted under authority ${editReferenceDoc}.`,
    };

    setHistoryList([newHistoryRecord, ...historyList]);
    setShowEditModal(false);
    setShowConfirmSave(false);

    if (onAddToast) {
      onAddToast(
        'success',
        'Compensation Record Updated',
        `Compensation for ${updatedEmployee.name} updated to SG ${editSG} Step ${editStep} (${formatCurrency(
          editBasicSalary
        )}), effective ${editEffectiveDate}.`
      );
    }
  };

  // Add Allowance Submission
  const handleSaveNewAllowance = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employeeList.find((e) => e.id === newAlwEmpId);
    if (!emp) return;

    const newAllowance: EmployeeAllowance = {
      id: `ALW-${String(allowanceList.length + 1).padStart(3, '0')}`,
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.department,
      allowanceName: newAlwName,
      category: newAlwCategory,
      amount: Number(newAlwAmount),
      frequency: newAlwFrequency,
      effectiveDate: newAlwEffectiveDate,
      status: 'Active',
      legalBasis: newAlwLegalBasis,
      notes: newAlwNotes,
    };

    setAllowanceList([newAllowance, ...allowanceList]);
    setShowAddAllowanceModal(false);
    if (onAddToast) {
      onAddToast(
        'success',
        'Allowance Assigned',
        `${newAlwName} (${formatCurrency(newAlwAmount)}) assigned to ${emp.name}.`
      );
    }
  };

  // Add Incentive Submission
  const handleSaveNewIncentive = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employeeList.find((e) => e.id === newIncEmpId);

    const newIncentive: EmployeeIncentive = {
      id: `INC-${String(incentiveList.length + 1).padStart(3, '0')}`,
      incentiveName: newIncName,
      employeeId: emp ? emp.id : undefined,
      employeeName: emp ? emp.name : undefined,
      department: emp ? emp.department : undefined,
      targetBeneficiaries: newIncBeneficiaries,
      amount: Number(newIncAmount),
      frequency: newIncFrequency,
      effectiveDate: newIncEffectiveDate,
      status: 'Active',
      legalBasis: newIncLegalBasis,
      notes: newIncNotes,
    };

    setIncentiveList([newIncentive, ...incentiveList]);
    setShowAddIncentiveModal(false);
    if (onAddToast) {
      onAddToast(
        'success',
        'Incentive Program Added',
        `${newIncName} (${formatCurrency(newIncAmount)}) configured successfully.`
      );
    }
  };

  // Summary Metrics
  const totalEmployeesCount = employeeList.length;
  const totalBasicSalaries = employeeList.reduce((sum, e) => sum + e.monthlySalary, 0);
  const avgBasicSalary = totalBasicSalaries / (totalEmployeesCount || 1);
  const totalMonthlyAllowances = allowanceList
    .filter((a) => a.status === 'Active')
    .reduce((sum, a) => sum + (a.frequency === 'Semi-Monthly' ? a.amount * 2 : a.amount), 0);
  const activeIncentivePrograms = incentiveList.filter((i) => i.status === 'Active').length;

  return (
    <div className="container-fluid p-3 p-md-4">
      {/* 1. Header Banner with Hospital Branding & System Identity */}
      <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-4 pb-2 border-bottom">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="badge bg-success-subtle text-success border border-success-subtle px-2.5 py-1 fw-semibold">
              <i className="bi bi-award-fill me-1"></i> Compensation Management
            </span>
            <span className="badge bg-light text-secondary border px-2 py-1">
              <i className="bi bi-shield-check text-primary me-1"></i> RA 7305 / DOH SSL Framework
            </span>
            {isFinance && (
              <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle px-2 py-1">
                <i className="bi bi-eye me-1"></i> Finance View-Only Access
              </span>
            )}
          </div>
          <h1 className="h4 fw-bold text-dark mb-1">
            Hospital Compensation, Salary Grade & Allowances Matrix
          </h1>
          <p className="text-muted small mb-0">
            {HOSPITAL_INFO.name} • Feeds official Basic Pay references into Payroll Semi-Monthly Computations
          </p>
        </div>

        {/* Quick Actions & Role Status */}
        <div className="d-flex flex-wrap align-items-center gap-2">
          {canEdit && (
            <>
              <button
                type="button"
                id="btn-assign-allowance-top"
                className="btn btn-outline-success btn-sm shadow-sm fw-medium d-inline-flex align-items-center gap-1.5"
                onClick={() => setShowAddAllowanceModal(true)}
              >
                <i className="bi bi-plus-circle"></i>
                <span>Assign Allowance</span>
              </button>
              <button
                type="button"
                id="btn-add-incentive-top"
                className="btn btn-outline-primary btn-sm shadow-sm fw-medium d-inline-flex align-items-center gap-1.5"
                onClick={() => setShowAddIncentiveModal(true)}
              >
                <i className="bi bi-gift"></i>
                <span>Add Incentive Plan</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* 2. Top Summary KPI Metric Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-3 p-3 h-100 bg-white border-start border-4 border-success">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-medium text-uppercase d-block mb-1">
                  Employees Monitored
                </span>
                <h3 className="h4 fw-bold text-dark mb-0">{totalEmployeesCount} Staff</h3>
                <span className="badge bg-success-subtle text-success mt-1 small">
                  100% Plantilla & Casual
                </span>
              </div>
              <div className="p-2.5 rounded-3 bg-success-subtle text-success">
                <i className="bi bi-people fs-5"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-3 p-3 h-100 bg-white border-start border-4 border-primary">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-medium text-uppercase d-block mb-1">
                  Average Basic Salary
                </span>
                <h3 className="h4 fw-bold text-dark mb-0">{formatCurrency(avgBasicSalary)}</h3>
                <span className="text-muted small mt-1 d-block">Monthly base per employee</span>
              </div>
              <div className="p-2.5 rounded-3 bg-primary-subtle text-primary">
                <i className="bi bi-cash-stack fs-5"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-3 p-3 h-100 bg-white border-start border-4 border-info">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-medium text-uppercase d-block mb-1">
                  Active Allowances
                </span>
                <h3 className="h4 fw-bold text-dark mb-0">{formatCurrency(totalMonthlyAllowances)}</h3>
                <span className="badge bg-info-subtle text-info-emphasis mt-1 small">
                  Magna Carta RA 7305 / RATA
                </span>
              </div>
              <div className="p-2.5 rounded-3 bg-info-subtle text-info">
                <i className="bi bi-shield-plus fs-5"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-3 p-3 h-100 bg-white border-start border-4 border-warning">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-medium text-uppercase d-block mb-1">
                  Compensation History
                </span>
                <h3 className="h4 fw-bold text-dark mb-0">{historyList.length} Logged Updates</h3>
                <span className="text-muted small mt-1 d-block">Audited step increments & NOSI</span>
              </div>
              <div className="p-2.5 rounded-3 bg-warning-subtle text-warning-emphasis">
                <i className="bi bi-clock-history fs-5"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Navigation Tabs */}
      <div className="card border-0 shadow-sm rounded-3 mb-4">
        <div className="card-header bg-white border-bottom p-2">
          <ul className="nav nav-pills card-header-pills gap-1" style={{ fontSize: '0.875rem' }}>
            <li className="nav-item">
              <button
                type="button"
                id="tab-btn-employee-compensation"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${
                  activeTab === 'employee-compensation' ? 'active bg-success text-white shadow-xs' : 'text-secondary'
                }`}
                onClick={() => {
                  setActiveTab('employee-compensation');
                }}
              >
                <i className="bi bi-person-badge me-1.5"></i> Employee Compensation
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                id="tab-btn-salary-grade"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${
                  activeTab === 'salary-grade-step' ? 'active bg-success text-white shadow-xs' : 'text-secondary'
                }`}
                onClick={() => setActiveTab('salary-grade-step')}
              >
                <i className="bi bi-table me-1.5"></i> Salary Grade & Step Schedule
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                id="tab-btn-allowances-incentives"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${
                  activeTab === 'allowances-incentives' ? 'active bg-success text-white shadow-xs' : 'text-secondary'
                }`}
                onClick={() => setActiveTab('allowances-incentives')}
              >
                <i className="bi bi-shield-check me-1.5"></i> Allowances & Incentives ({allowanceList.length + incentiveList.length})
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                id="tab-btn-compensation-history"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${
                  activeTab === 'compensation-history' ? 'active bg-success text-white shadow-xs' : 'text-secondary'
                }`}
                onClick={() => setActiveTab('compensation-history')}
              >
                <i className="bi bi-clock-history me-1.5"></i> Compensation History ({historyList.length})
              </button>
            </li>
          </ul>
        </div>

        {/* ========================================================= */}
        {/* TAB 1: EMPLOYEE COMPENSATION TABLE & PROFILE VIEW */}
        {/* ========================================================= */}
        {activeTab === 'employee-compensation' && (
          <div className="card-body p-3 p-md-4">
            {/* If an employee is selected, display their detailed Compensation Profile */}
            {selectedEmployee ? (
              <div>
                {/* Back to table header */}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 pb-3 mb-4 border-bottom">
                  <div className="d-flex align-items-center gap-2">
                    <button
                      type="button"
                      id="btn-back-to-employees-list"
                      className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                      onClick={() => setSelectedEmployeeId(null)}
                    >
                      <i className="bi bi-arrow-left"></i> Back to Employee List
                    </button>
                    <span className="text-muted">|</span>
                    <h5 className="h6 fw-bold text-dark mb-0">
                      Employee Compensation Profile: {selectedEmployee.name}
                    </h5>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    {canEdit ? (
                      <button
                        type="button"
                        id="btn-edit-profile-compensation"
                        className="btn btn-success btn-sm d-inline-flex align-items-center gap-1.5 shadow-xs"
                        onClick={() => handleOpenEditModal(selectedEmployee)}
                      >
                        <i className="bi bi-pencil-square"></i> Edit Compensation
                      </button>
                    ) : (
                      <span className="badge bg-light text-muted border px-2.5 py-1.5">
                        <i className="bi bi-lock me-1"></i> Read-Only (Finance)
                      </span>
                    )}
                  </div>
                </div>

                {/* Profile Overview Banner */}
                <div className="card bg-light border-0 rounded-3 p-3 p-md-4 mb-4">
                  <div className="row g-3 align-items-center">
                    <div className="col-12 col-md-7">
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center fw-bold fs-4 flex-shrink-0"
                          style={{ width: '56px', height: '56px' }}
                        >
                          {selectedEmployee.name.charAt(0)}
                        </div>
                        <div>
                          <div className="d-flex align-items-center gap-2 flex-wrap">
                            <h4 className="h5 fw-bold text-dark mb-0">{selectedEmployee.name}</h4>
                            <span className="badge bg-success-subtle text-success border border-success-subtle">
                              {selectedEmployee.id}
                            </span>
                            <span className="badge bg-secondary-subtle text-secondary">
                              {selectedEmployee.employmentStatus}
                            </span>
                          </div>
                          <p className="text-muted small mb-0 mt-1">
                            <strong className="text-dark">{selectedEmployee.position}</strong> • {selectedEmployee.department} Division
                          </p>
                          <p className="text-muted small mb-0">
                            TIN: {selectedEmployee.tinNumber} • PhilHealth: {selectedEmployee.philhealthNumber} • Bank: {selectedEmployee.bankAccountNumber}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="col-12 col-md-5 text-md-end border-top border-md-top-0 pt-3 pt-md-0">
                      <span className="text-muted small d-block">Total Monthly Compensation Package</span>
                      <h3 className="h3 fw-bold text-success mb-1">
                        {formatCurrency(
                          selectedEmployee.monthlySalary +
                            getEmployeeAllowancesTotal(selectedEmployee.id) +
                            getEmployeeIncentivesTotal(selectedEmployee.id)
                        )}
                      </h3>
                      <span className="text-muted small">
                        Basic Pay: {formatCurrency(selectedEmployee.monthlySalary)} / mo
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3 Detail Cards: Base Matrix, Allowances, Incentives */}
                <div className="row g-4 mb-4">
                  {/* Card 1: Salary Grade & Base Pay Breakdown */}
                  <div className="col-12 col-lg-4">
                    <div className="card border h-100 shadow-2xs rounded-3">
                      <div className="card-header bg-white border-bottom py-2.5 px-3 d-flex justify-content-between align-items-center">
                        <span className="fw-bold text-dark small">
                          <i className="bi bi-table text-success me-1.5"></i> Salary Grade & Base Pay
                        </span>
                        <span className="badge bg-success-subtle text-success">
                          SG {getEmployeeSalaryGradeInfo(selectedEmployee).grade} Step {getEmployeeSalaryGradeInfo(selectedEmployee).step}
                        </span>
                      </div>
                      <div className="card-body p-3 small">
                        <div className="d-flex justify-content-between py-1.5 border-bottom">
                          <span className="text-muted">Monthly Basic Salary:</span>
                          <strong className="text-dark">{formatCurrency(selectedEmployee.monthlySalary)}</strong>
                        </div>
                        <div className="d-flex justify-content-between py-1.5 border-bottom">
                          <span className="text-muted">Semi-Monthly (Payroll Cut-off):</span>
                          <strong className="text-primary">{formatCurrency(selectedEmployee.monthlySalary / 2)}</strong>
                        </div>
                        <div className="d-flex justify-content-between py-1.5 border-bottom">
                          <span className="text-muted">Daily Equivalent (22 days):</span>
                          <span className="font-monospace">{formatCurrency(selectedEmployee.dailyRate)}</span>
                        </div>
                        <div className="d-flex justify-content-between py-1.5 border-bottom">
                          <span className="text-muted">Hourly Rate (8 hrs/day):</span>
                          <span className="font-monospace">{formatCurrency(selectedEmployee.hourlyRate)}</span>
                        </div>
                        <div className="d-flex justify-content-between py-1.5">
                          <span className="text-muted">Tax Classification:</span>
                          <span className="badge bg-light text-dark border">{selectedEmployee.taxStatus}</span>
                        </div>

                        {/* Connection Notice */}
                        <div className="p-2.5 mt-3 rounded-2 bg-success-subtle text-success-emphasis border border-success-subtle">
                          <div className="d-flex align-items-start gap-2">
                            <i className="bi bi-link-45deg fs-6 flex-shrink-0 mt-0.5"></i>
                            <div className="text-[11px] leading-tight">
                              <strong>Connection to Payroll:</strong> This Semi-Monthly Basic of{' '}
                              <strong>{formatCurrency(selectedEmployee.monthlySalary / 2)}</strong> serves as the direct base
                              for Gross Pay calculations in each payroll cut-off period.
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Authorized Allowances */}
                  <div className="col-12 col-lg-4">
                    <div className="card border h-100 shadow-2xs rounded-3">
                      <div className="card-header bg-white border-bottom py-2.5 px-3 d-flex justify-content-between align-items-center">
                        <span className="fw-bold text-dark small">
                          <i className="bi bi-shield-plus text-primary me-1.5"></i> Authorized Allowances
                        </span>
                        <span className="badge bg-primary-subtle text-primary">
                          {getEmployeeAllowances(selectedEmployee.id).length} Active
                        </span>
                      </div>
                      <div className="card-body p-3 small d-flex flex-column justify-content-between">
                        <div>
                          {getEmployeeAllowances(selectedEmployee.id).length > 0 ? (
                            <div className="space-y-2">
                              {getEmployeeAllowances(selectedEmployee.id).map((alw) => (
                                <div key={alw.id} className="p-2 border rounded-2 bg-light mb-2">
                                  <div className="d-flex justify-content-between align-items-start">
                                    <strong className="text-dark d-block">{alw.allowanceName}</strong>
                                    <span className="badge bg-success-subtle text-success font-monospace">
                                      +{formatCurrency(alw.amount)}
                                    </span>
                                  </div>
                                  <div className="d-flex justify-content-between text-[11px] text-muted mt-1">
                                    <span>{alw.category}</span>
                                    <span>{alw.frequency}</span>
                                  </div>
                                  <div className="text-[10px] text-secondary mt-0.5 fst-italic">
                                    {alw.legalBasis}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-4 text-muted">
                              <i className="bi bi-info-circle d-block mb-1 fs-5"></i>
                              <span>No individual specific allowances assigned. Institutional base rules apply.</span>
                            </div>
                          )}
                        </div>

                        <div className="pt-2 border-top mt-2 d-flex justify-content-between fw-bold text-dark">
                          <span>Total Monthly Allowances:</span>
                          <span className="text-primary">{formatCurrency(getEmployeeAllowancesTotal(selectedEmployee.id))}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Incentives & Merit Plans */}
                  <div className="col-12 col-lg-4">
                    <div className="card border h-100 shadow-2xs rounded-3">
                      <div className="card-header bg-white border-bottom py-2.5 px-3 d-flex justify-content-between align-items-center">
                        <span className="fw-bold text-dark small">
                          <i className="bi bi-gift text-warning-emphasis me-1.5"></i> Incentives & Merit
                        </span>
                        <span className="badge bg-warning-subtle text-warning-emphasis">
                          {getEmployeeIncentives(selectedEmployee.id).length} Plans
                        </span>
                      </div>
                      <div className="card-body p-3 small d-flex flex-column justify-content-between">
                        <div>
                          {getEmployeeIncentives(selectedEmployee.id).length > 0 ? (
                            <div className="space-y-2">
                              {getEmployeeIncentives(selectedEmployee.id).map((inc) => (
                                <div key={inc.id} className="p-2 border rounded-2 bg-light mb-2">
                                  <div className="d-flex justify-content-between align-items-start">
                                    <strong className="text-dark d-block">{inc.incentiveName}</strong>
                                    <span className="badge bg-warning-subtle text-warning-emphasis font-monospace">
                                      +{formatCurrency(inc.amount)}
                                    </span>
                                  </div>
                                  <div className="d-flex justify-content-between text-[11px] text-muted mt-1">
                                    <span>{inc.targetBeneficiaries}</span>
                                    <span>{inc.frequency}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-4 text-muted">
                              <i className="bi bi-info-circle d-block mb-1 fs-5"></i>
                              <span>No active individual incentive records.</span>
                            </div>
                          )}
                        </div>

                        <div className="pt-2 border-top mt-2 d-flex justify-content-between fw-bold text-dark">
                          <span>Total Monthly Incentives:</span>
                          <span className="text-warning-emphasis">{formatCurrency(getEmployeeIncentivesTotal(selectedEmployee.id))}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Formula Summary Bar */}
                <div className="card border rounded-3 p-3 bg-white shadow-xs">
                  <h6 className="fw-bold text-dark small mb-3">
                    <i className="bi bi-calculator me-1 text-success"></i> Compensation Calculation Summary
                  </h6>
                  <div className="row g-2 text-center align-items-center">
                    <div className="col-12 col-md-3">
                      <div className="p-2.5 bg-light rounded-2 border">
                        <span className="text-muted small d-block">Monthly Basic</span>
                        <strong className="text-dark fs-6">{formatCurrency(selectedEmployee.monthlySalary)}</strong>
                      </div>
                    </div>
                    <div className="col-12 col-md-1 text-muted fs-5 fw-bold">+</div>
                    <div className="col-12 col-md-3">
                      <div className="p-2.5 bg-light rounded-2 border">
                        <span className="text-muted small d-block">Total Allowances</span>
                        <strong className="text-primary fs-6">{formatCurrency(getEmployeeAllowancesTotal(selectedEmployee.id))}</strong>
                      </div>
                    </div>
                    <div className="col-12 col-md-1 text-muted fs-5 fw-bold">+</div>
                    <div className="col-12 col-md-2">
                      <div className="p-2.5 bg-light rounded-2 border">
                        <span className="text-muted small d-block">Incentives</span>
                        <strong className="text-warning-emphasis fs-6">{formatCurrency(getEmployeeIncentivesTotal(selectedEmployee.id))}</strong>
                      </div>
                    </div>
                    <div className="col-12 col-md-1 text-muted fs-5 fw-bold">=</div>
                    <div className="col-12 col-md-1">
                      <div className="p-2.5 bg-success-subtle rounded-2 border border-success">
                        <span className="text-success small d-block fw-bold">Total Pkg</span>
                        <strong className="text-success fs-6">
                          {formatCurrency(
                            selectedEmployee.monthlySalary +
                              getEmployeeAllowancesTotal(selectedEmployee.id) +
                              getEmployeeIncentivesTotal(selectedEmployee.id)
                          )}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Standard Employee Compensation List Table */
              <div>
                {/* Search & Filter Toolbar */}
                <div className="row g-3 mb-3 align-items-center justify-content-between">
                  <div className="col-12 col-md-4">
                    <div className="input-group input-group-sm">
                      <span className="input-group-text bg-light text-muted border-end-0">
                        <i className="bi bi-search"></i>
                      </span>
                      <input
                        type="text"
                        id="input-search-employee-compensation"
                        className="form-control border-start-0"
                        placeholder="Search employee name, ID, or position..."
                        value={empSearch}
                        onChange={(e) => setEmpSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="col-12 col-md-8 d-flex flex-wrap align-items-center justify-content-md-end gap-2">
                    <div className="d-flex align-items-center gap-1.5">
                      <span className="text-muted small">Department:</span>
                      <select
                        id="select-dept-filter-comp"
                        className="form-select form-select-sm"
                        style={{ width: 'auto' }}
                        value={deptFilter}
                        onChange={(e) => setDeptFilter(e.target.value)}
                      >
                        <option value="All">All Departments</option>
                        <option value="Medical Services">Medical Services</option>
                        <option value="Nursing">Nursing</option>
                        <option value="Pharmacy">Pharmacy</option>
                        <option value="Laboratory">Laboratory</option>
                        <option value="Radiology">Radiology</option>
                        <option value="Finance">Finance</option>
                        <option value="Administration">Administration</option>
                        <option value="Human Resources">Human Resources</option>
                      </select>
                    </div>

                    <div className="d-flex align-items-center gap-1.5">
                      <span className="text-muted small">Status:</span>
                      <select
                        id="select-status-filter-comp"
                        className="form-select form-select-sm"
                        style={{ width: 'auto' }}
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                      >
                        <option value="All">All Statuses</option>
                        <option value="Regular">Regular</option>
                        <option value="Casual">Casual</option>
                        <option value="Contractual">Contractual</option>
                        <option value="Job Order">Job Order</option>
                        <option value="Locum">Locum</option>
                      </select>
                    </div>

                    <span className="badge bg-light text-secondary border px-2.5 py-1.5 small">
                      Showing {filteredEmployees.length} of {employeeList.length} staff
                    </span>
                  </div>
                </div>

                {/* Table */}
                <div className="table-responsive border rounded-3">
                  <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.84rem' }}>
                    <thead className="table-light text-secondary text-uppercase fw-semibold" style={{ fontSize: '0.72rem' }}>
                      <tr>
                        <th className="ps-3 py-2.5">Employee ID & Name</th>
                        <th className="py-2.5">Department & Position</th>
                        <th className="py-2.5 text-center">Salary Grade & Step</th>
                        <th className="py-2.5 text-end">Monthly Basic</th>
                        <th className="py-2.5 text-end">Allowances</th>
                        <th className="py-2.5 text-end">Incentives</th>
                        <th className="py-2.5 text-end">Total Monthly</th>
                        <th className="py-2.5 text-center">Status</th>
                        <th className="py-2.5 text-end pe-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {filteredEmployees.length > 0 ? (
                        filteredEmployees.map((emp) => {
                          const sgInfo = getEmployeeSalaryGradeInfo(emp);
                          const alwTotal = getEmployeeAllowancesTotal(emp.id);
                          const incTotal = getEmployeeIncentivesTotal(emp.id);
                          const totalMonthly = emp.monthlySalary + alwTotal + incTotal;

                          return (
                            <tr key={emp.id} className="hover-bg-light">
                              <td className="ps-3 py-2.5">
                                <div className="d-flex align-items-center gap-2">
                                  <div
                                    className="rounded-circle bg-success-subtle text-success d-flex align-items-center justify-content-center fw-bold small flex-shrink-0"
                                    style={{ width: '32px', height: '32px' }}
                                  >
                                    {emp.name.charAt(0)}
                                  </div>
                                  <div>
                                    <button
                                      type="button"
                                      className="btn btn-link text-decoration-none p-0 text-dark fw-bold text-start small d-block"
                                      onClick={() => setSelectedEmployeeId(emp.id)}
                                    >
                                      {emp.name}
                                    </button>
                                    <span className="text-muted text-[11px]">{emp.id}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-2.5">
                                <span className="fw-medium text-dark d-block">{emp.position}</span>
                                <span className="text-muted small">{emp.department}</span>
                              </td>
                              <td className="py-2.5 text-center">
                                <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 font-monospace">
                                  SG {sgInfo.grade} Step {sgInfo.step}
                                </span>
                              </td>
                              <td className="py-2.5 text-end fw-semibold text-dark font-monospace">
                                {formatCurrency(emp.monthlySalary)}
                              </td>
                              <td className="py-2.5 text-end text-primary font-monospace">
                                {alwTotal > 0 ? `+${formatCurrency(alwTotal)}` : '—'}
                              </td>
                              <td className="py-2.5 text-end text-warning-emphasis font-monospace">
                                {incTotal > 0 ? `+${formatCurrency(incTotal)}` : '—'}
                              </td>
                              <td className="py-2.5 text-end fw-bold text-success font-monospace">
                                {formatCurrency(totalMonthly)}
                              </td>
                              <td className="py-2.5 text-center">
                                <span
                                  className={`badge px-2 py-1 rounded-pill ${
                                    emp.employmentStatus === 'Regular'
                                      ? 'bg-success-subtle text-success'
                                      : emp.employmentStatus === 'Casual'
                                      ? 'bg-primary-subtle text-primary'
                                      : 'bg-secondary-subtle text-secondary'
                                  }`}
                                  style={{ fontSize: '0.72rem' }}
                                >
                                  {emp.employmentStatus}
                                </span>
                              </td>
                              <td className="py-2.5 text-end pe-3">
                                <div className="btn-group btn-group-sm">
                                  <button
                                    type="button"
                                    id={`btn-view-profile-${emp.id}`}
                                    className="btn btn-outline-secondary btn-sm"
                                    title="View Detailed Compensation Profile"
                                    onClick={() => setSelectedEmployeeId(emp.id)}
                                  >
                                    <i className="bi bi-eye"></i> View
                                  </button>
                                  {canEdit && (
                                    <button
                                      type="button"
                                      id={`btn-edit-comp-${emp.id}`}
                                      className="btn btn-outline-success btn-sm"
                                      title="Edit Salary Grade & Basic Pay"
                                      onClick={() => handleOpenEditModal(emp)}
                                    >
                                      <i className="bi bi-pencil"></i> Edit
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={9} className="text-center py-4 text-muted">
                            <i className="bi bi-search fs-4 d-block mb-1"></i>
                            <span>No employee compensation records found matching your filters.</span>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: SALARY GRADE & STEP SCHEDULE (EO 64 / DBM NBC) */}
        {/* ========================================================= */}
        {activeTab === 'salary-grade-step' && (
          <div className="card-body p-3 p-md-4">
            {/* Informational Banner */}
            <div className="alert alert-success border-0 bg-success-subtle d-flex align-items-start gap-2.5 mb-4 p-3 rounded-3">
              <i className="bi bi-info-circle-fill text-success fs-5 flex-shrink-0 mt-0.5"></i>
              <div className="small text-success-emphasis">
                <strong>Configurable Salary Schedule:</strong> Philippine DOH Hospital Salary Standardization Law (SSL)
                & Executive Order No. 64 / DBM National Budget Circular schedule. Structured cleanly in code so official schedules
                can be updated or replaced without modifying the user interface.
              </div>
            </div>

            {/* Quick Rate Inspector Tool */}
            <div className="card border rounded-3 p-3 mb-4 bg-light">
              <div className="row g-3 align-items-center">
                <div className="col-12 col-md-5">
                  <h6 className="fw-bold text-dark small mb-1">
                    <i className="bi bi-calculator me-1 text-success"></i> Salary Rate Converter & Inspector
                  </h6>
                  <p className="text-muted text-[11px] mb-2">
                    Inspect standard monthly, semi-monthly, daily, and hourly equivalent rates.
                  </p>
                  <div className="d-flex gap-2">
                    <div className="flex-grow-1">
                      <label className="text-[11px] text-muted fw-semibold mb-1">Select Salary Grade</label>
                      <select
                        id="inspector-select-sg"
                        className="form-select form-select-sm"
                        value={inspectorSG}
                        onChange={(e) => setInspectorSG(Number(e.target.value))}
                      >
                        {MOCK_SALARY_GRADE_TABLE.map((r) => (
                          <option key={r.grade} value={r.grade}>
                            SG {r.grade} ({r.positions[0] || 'Hospital Staff'})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div style={{ width: '110px' }}>
                      <label className="text-[11px] text-muted fw-semibold mb-1">Step (1-8)</label>
                      <select
                        id="inspector-select-step"
                        className="form-select form-select-sm"
                        value={inspectorStep}
                        onChange={(e) => setInspectorStep(Number(e.target.value))}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                          <option key={s} value={s}>
                            Step {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-md-7">
                  <div className="row g-2 text-center">
                    <div className="col-6 col-sm-3">
                      <div className="p-2 bg-white rounded-2 border">
                        <span className="text-muted text-[10px] d-block text-uppercase">Monthly</span>
                        <strong className="text-success font-monospace">{formatCurrency(inspectorAmount)}</strong>
                      </div>
                    </div>
                    <div className="col-6 col-sm-3">
                      <div className="p-2 bg-white rounded-2 border">
                        <span className="text-muted text-[10px] d-block text-uppercase">Semi-Monthly</span>
                        <strong className="text-primary font-monospace">{formatCurrency(inspectorSemiMonthly)}</strong>
                      </div>
                    </div>
                    <div className="col-6 col-sm-3">
                      <div className="p-2 bg-white rounded-2 border">
                        <span className="text-muted text-[10px] d-block text-uppercase">Daily (22d)</span>
                        <strong className="text-dark font-monospace">{formatCurrency(inspectorDaily)}</strong>
                      </div>
                    </div>
                    <div className="col-6 col-sm-3">
                      <div className="p-2 bg-white rounded-2 border">
                        <span className="text-muted text-[10px] d-block text-uppercase">Hourly (8h)</span>
                        <strong className="text-dark font-monospace">{formatCurrency(inspectorHourly)}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Matrix Search & Table */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
              <h5 className="h6 fw-bold text-dark mb-0">Salary Grade Matrix (SG 1 to SG 33 • Steps 1 to 8)</h5>
              <div className="input-group input-group-sm" style={{ maxWidth: '300px' }}>
                <span className="input-group-text bg-light text-muted"><i className="bi bi-search"></i></span>
                <input
                  type="text"
                  id="input-search-salary-grade-matrix"
                  className="form-control"
                  placeholder="Filter by SG or position..."
                  value={matrixSearch}
                  onChange={(e) => setMatrixSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="table-responsive border rounded-3">
              <table className="table table-bordered table-hover align-middle mb-0" style={{ fontSize: '0.81rem' }}>
                <thead className="table-light text-center text-secondary text-uppercase fw-semibold" style={{ fontSize: '0.70rem' }}>
                  <tr>
                    <th style={{ width: '80px' }}>Grade</th>
                    <th>Step 1</th>
                    <th>Step 2</th>
                    <th>Step 3</th>
                    <th>Step 4</th>
                    <th>Step 5</th>
                    <th>Step 6</th>
                    <th>Step 7</th>
                    <th>Step 8</th>
                    <th style={{ minWidth: '220px' }}>Sample DJNRMHS Positions</th>
                  </tr>
                </thead>
                <tbody>
                  {MOCK_SALARY_GRADE_TABLE.filter((row) =>
                    matrixSearch
                      ? `SG ${row.grade}`.toLowerCase().includes(matrixSearch.toLowerCase()) ||
                        row.positions.some((p) => p.toLowerCase().includes(matrixSearch.toLowerCase()))
                      : true
                  ).map((row) => (
                    <tr key={row.grade}>
                      <td className="text-center fw-bold text-success bg-light font-monospace">
                        SG {row.grade}
                      </td>
                      <td className="text-end font-monospace">{formatCurrency(row.step1)}</td>
                      <td className="text-end font-monospace">{formatCurrency(row.step2)}</td>
                      <td className="text-end font-monospace">{formatCurrency(row.step3)}</td>
                      <td className="text-end font-monospace">{formatCurrency(row.step4)}</td>
                      <td className="text-end font-monospace">{formatCurrency(row.step5)}</td>
                      <td className="text-end font-monospace">{formatCurrency(row.step6)}</td>
                      <td className="text-end font-monospace">{formatCurrency(row.step7)}</td>
                      <td className="text-end font-monospace fw-bold text-dark bg-light-subtle">
                        {formatCurrency(row.step8)}
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          {row.positions.map((pos, idx) => (
                            <span
                              key={idx}
                              className="badge bg-secondary-subtle text-secondary font-sans"
                              style={{ fontSize: '0.69rem' }}
                            >
                              {pos}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: ALLOWANCES & INCENTIVES */}
        {/* ========================================================= */}
        {activeTab === 'allowances-incentives' && (
          <div className="card-body p-3 p-md-4">
            {/* Sub Tabs */}
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
              <ul className="nav nav-tabs border-bottom-0">
                <li className="nav-item">
                  <button
                    type="button"
                    id="subtab-allowances"
                    className={`nav-link py-2 px-3 fw-medium ${
                      allowanceSubTab === 'allowances' ? 'active text-success fw-bold border-bottom-0' : 'text-muted'
                    }`}
                    onClick={() => setAllowanceSubTab('allowances')}
                  >
                    <i className="bi bi-shield-plus me-1.5"></i> Employee Allowances ({allowanceList.length})
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    id="subtab-incentives"
                    className={`nav-link py-2 px-3 fw-medium ${
                      allowanceSubTab === 'incentives' ? 'active text-success fw-bold border-bottom-0' : 'text-muted'
                    }`}
                    onClick={() => setAllowanceSubTab('incentives')}
                  >
                    <i className="bi bi-gift me-1.5"></i> Health Incentives & Merit ({incentiveList.length})
                  </button>
                </li>
              </ul>

              {canEdit && (
                <div>
                  {allowanceSubTab === 'allowances' ? (
                    <button
                      type="button"
                      id="btn-add-allowance-subtab"
                      className="btn btn-success btn-sm d-inline-flex align-items-center gap-1 shadow-xs"
                      onClick={() => setShowAddAllowanceModal(true)}
                    >
                      <i className="bi bi-plus-circle"></i> Assign Allowance
                    </button>
                  ) : (
                    <button
                      type="button"
                      id="btn-add-incentive-subtab"
                      className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1 shadow-xs"
                      onClick={() => setShowAddIncentiveModal(true)}
                    >
                      <i className="bi bi-plus-circle"></i> Add Incentive Program
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Sub-tab 1: Allowances */}
            {allowanceSubTab === 'allowances' && (
              <div>
                {/* Standard Statutory Reference Cards */}
                <div className="row g-3 mb-4">
                  <div className="col-12 col-md-4">
                    <div className="card border-0 bg-success-subtle p-3 rounded-3 h-100">
                      <span className="badge bg-success text-white w-fit mb-2" style={{ width: 'fit-content' }}>
                        RA 7305 Magna Carta
                      </span>
                      <h6 className="fw-bold text-success mb-1">Hazard Allowance</h6>
                      <p className="text-muted small mb-2">
                        High risk clinical areas (Operating Room, ICU, Infectious/Tala Sanitarium Wards).
                      </p>
                      <h4 className="h5 fw-bold text-dark mb-0">25.0% of Basic Salary</h4>
                    </div>
                  </div>

                  <div className="col-12 col-md-4">
                    <div className="card border-0 bg-primary-subtle p-3 rounded-3 h-100">
                      <span className="badge bg-primary text-white w-fit mb-2" style={{ width: 'fit-content' }}>
                        DOH AO 2016-0041
                      </span>
                      <h6 className="fw-bold text-primary mb-1">Subsistence & Laundry</h6>
                      <p className="text-muted small mb-2">
                        Daily meal subsistence (₱50/day) and monthly standard hospital laundry allowance.
                      </p>
                      <h4 className="h5 fw-bold text-dark mb-0">₱1,650.00 / month</h4>
                    </div>
                  </div>

                  <div className="col-12 col-md-4">
                    <div className="card border-0 bg-warning-subtle p-3 rounded-3 h-100">
                      <span className="badge bg-warning-emphasis text-white w-fit mb-2" style={{ width: 'fit-content' }}>
                        DBM Circular
                      </span>
                      <h6 className="fw-bold text-warning-emphasis mb-1">RATA (Representation & Transpo)</h6>
                      <p className="text-muted small mb-2">
                        Authorized allowance for Division Chiefs, Medical Specialists III, and Department Heads.
                      </p>
                      <h4 className="h5 fw-bold text-dark mb-0">₱5,000.00 / month</h4>
                    </div>
                  </div>
                </div>

                {/* Allowances Table */}
                <h5 className="h6 fw-bold text-dark mb-3">Active Employee Allowance Assignments</h5>
                <div className="table-responsive border rounded-3">
                  <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.84rem' }}>
                    <thead className="table-light text-secondary text-uppercase fw-semibold" style={{ fontSize: '0.72rem' }}>
                      <tr>
                        <th className="ps-3 py-2.5">Allowance Name</th>
                        <th className="py-2.5">Beneficiary / Employee</th>
                        <th className="py-2.5">Category</th>
                        <th className="py-2.5 text-end">Amount</th>
                        <th className="py-2.5 text-center">Frequency</th>
                        <th className="py-2.5">Legal Basis / Mandate</th>
                        <th className="py-2.5 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allowanceList.map((alw) => (
                        <tr key={alw.id}>
                          <td className="ps-3 py-2.5 fw-semibold text-dark">{alw.allowanceName}</td>
                          <td className="py-2.5">
                            <span className="fw-medium text-dark d-block">{alw.employeeName}</span>
                            <span className="text-muted small">{alw.department} • {alw.employeeId}</span>
                          </td>
                          <td className="py-2.5">
                            <span className="badge bg-light text-secondary border">{alw.category}</span>
                          </td>
                          <td className="py-2.5 text-end fw-bold text-success font-monospace">
                            {formatCurrency(alw.amount)}
                          </td>
                          <td className="py-2.5 text-center">
                            <span className="badge bg-light text-dark border">{alw.frequency}</span>
                          </td>
                          <td className="py-2.5 text-muted small" style={{ maxWidth: '280px' }}>
                            {alw.legalBasis}
                          </td>
                          <td className="py-2.5 text-center">
                            <span className="badge bg-success-subtle text-success">{alw.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Sub-tab 2: Incentives */}
            {allowanceSubTab === 'incentives' && (
              <div>
                <h5 className="h6 fw-bold text-dark mb-3">Institutional & Performance Incentives</h5>
                <div className="table-responsive border rounded-3 mb-4">
                  <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.84rem' }}>
                    <thead className="table-light text-secondary text-uppercase fw-semibold" style={{ fontSize: '0.72rem' }}>
                      <tr>
                        <th className="ps-3 py-2.5">Incentive Program</th>
                        <th className="py-2.5">Beneficiaries / Target Group</th>
                        <th className="py-2.5 text-end">Amount / Value</th>
                        <th className="py-2.5 text-center">Disbursement Schedule</th>
                        <th className="py-2.5">Legal Basis / Authority</th>
                        <th className="py-2.5 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {incentiveList.map((inc) => (
                        <tr key={inc.id}>
                          <td className="ps-3 py-2.5">
                            <strong className="text-dark d-block">{inc.incentiveName}</strong>
                            {inc.employeeName && (
                              <span className="text-muted small">Assigned: {inc.employeeName}</span>
                            )}
                          </td>
                          <td className="py-2.5 text-secondary">{inc.targetBeneficiaries}</td>
                          <td className="py-2.5 text-end fw-bold text-warning-emphasis font-monospace">
                            {formatCurrency(inc.amount)}
                          </td>
                          <td className="py-2.5 text-center">
                            <span className="badge bg-light text-dark border">{inc.frequency}</span>
                          </td>
                          <td className="py-2.5 text-muted small">{inc.legalBasis}</td>
                          <td className="py-2.5 text-center">
                            <span
                              className={`badge ${
                                inc.status === 'Active'
                                  ? 'bg-success-subtle text-success'
                                  : 'bg-primary-subtle text-primary'
                              }`}
                            >
                              {inc.status}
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
        )}

        {/* ========================================================= */}
        {/* TAB 4: COMPENSATION HISTORY */}
        {/* ========================================================= */}
        {activeTab === 'compensation-history' && (
          <div className="card-body p-3 p-md-4">
            {/* Header & Filter Controls */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
              <div>
                <h5 className="h6 fw-bold text-dark mb-0">Historical Compensation Tracking & Audit Logs</h5>
                <p className="text-muted small mb-0">
                  Comprehensive audit trail of step increments, promotions, position reclassifications, and SSL tranche adjustments.
                </p>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2">
                <div className="input-group input-group-sm" style={{ width: '220px' }}>
                  <span className="input-group-text bg-light text-muted"><i className="bi bi-search"></i></span>
                  <input
                    type="text"
                    id="input-search-comp-history"
                    className="form-control"
                    placeholder="Search staff or doc..."
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                  />
                </div>

                <select
                  id="select-history-reason-filter"
                  className="form-select form-select-sm"
                  style={{ width: 'auto' }}
                  value={historyReasonFilter}
                  onChange={(e) => setHistoryReasonFilter(e.target.value)}
                >
                  <option value="All">All Adjustment Reasons</option>
                  <option value="Step Increase">Step Increase</option>
                  <option value="Promotion">Promotion</option>
                  <option value="Position Change">Position Change</option>
                  <option value="Salary Adjustment">Salary Adjustment</option>
                  <option value="Other Authorized Change">Other Authorized Change</option>
                </select>
              </div>
            </div>

            {/* History Table */}
            <div className="table-responsive border rounded-3">
              <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.83rem' }}>
                <thead className="table-light text-secondary text-uppercase fw-semibold" style={{ fontSize: '0.71rem' }}>
                  <tr>
                    <th className="ps-3 py-2.5">Effective Date</th>
                    <th className="py-2.5">Employee Name & Position</th>
                    <th className="py-2.5 text-center">Previous Grade/Step</th>
                    <th className="py-2.5 text-end">Previous Basic</th>
                    <th className="py-2.5 text-center">New Grade/Step</th>
                    <th className="py-2.5 text-end">New Basic</th>
                    <th className="py-2.5 text-end">Variance</th>
                    <th className="py-2.5 text-center">Reason</th>
                    <th className="py-2.5 pe-3">Authority / Updated By</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {historyList
                    .filter((h) => {
                      const matchesSearch =
                        h.employeeName.toLowerCase().includes(historySearch.toLowerCase()) ||
                        h.employeeId.toLowerCase().includes(historySearch.toLowerCase()) ||
                        (h.referenceDoc && h.referenceDoc.toLowerCase().includes(historySearch.toLowerCase()));
                      const matchesReason =
                        historyReasonFilter === 'All' || h.reason === historyReasonFilter;
                      return matchesSearch && matchesReason;
                    })
                    .map((h) => {
                      const diff = h.newBasicSalary - h.previousBasicSalary;
                      const pct = ((diff / (h.previousBasicSalary || 1)) * 100).toFixed(1);

                      return (
                        <tr key={h.id} className="hover-bg-light">
                          <td className="ps-3 py-2.5 font-monospace text-dark fw-semibold text-[11px]">
                            {h.effectiveDate}
                          </td>
                          <td className="py-2.5">
                            <span className="fw-bold text-dark d-block">{h.employeeName}</span>
                            <span className="text-muted text-[11px]">{h.position} • {h.department}</span>
                          </td>
                          <td className="py-2.5 text-center">
                            <span className="badge bg-light text-secondary border font-monospace">
                              SG {h.previousSalaryGrade} Step {h.previousStep}
                            </span>
                          </td>
                          <td className="py-2.5 text-end text-muted font-monospace">
                            {formatCurrency(h.previousBasicSalary)}
                          </td>
                          <td className="py-2.5 text-center">
                            <span className="badge bg-success-subtle text-success border border-success-subtle font-monospace">
                              SG {h.newSalaryGrade} Step {h.newStep}
                            </span>
                          </td>
                          <td className="py-2.5 text-end fw-bold text-dark font-monospace">
                            {formatCurrency(h.newBasicSalary)}
                          </td>
                          <td className="py-2.5 text-end font-monospace">
                            <span className={`badge ${diff >= 0 ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                              {diff >= 0 ? `+${formatCurrency(diff)}` : formatCurrency(diff)} ({diff >= 0 ? `+${pct}%` : `${pct}%`})
                            </span>
                          </td>
                          <td className="py-2.5 text-center">
                            <span className="badge bg-light text-dark border">{h.reason}</span>
                          </td>
                          <td className="py-2.5 pe-3">
                            <span className="fw-medium text-dark d-block text-[11px]">{h.referenceDoc || 'Official HRMO Notice'}</span>
                            <span className="text-muted text-[10px]">{h.updatedBy}</span>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* EDIT COMPENSATION MODAL (Bootstrap 5.3) */}
      {/* ========================================================= */}
      {showEditModal && editingEmp && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-lg rounded-3">
              <div className="modal-header bg-success text-white py-3 px-4">
                <h5 className="modal-title h6 fw-bold mb-0">
                  <i className="bi bi-pencil-square me-2"></i> Update Employee Compensation Record
                </h5>
                <button
                  type="button"
                  id="btn-close-edit-comp-modal"
                  className="btn-close btn-close-white"
                  aria-label="Close"
                  onClick={() => setShowEditModal(false)}
                ></button>
              </div>

              <form onSubmit={handleSaveCompensation}>
                <div className="modal-body p-4">
                  {/* Validation Alert */}
                  {editValidationError && (
                    <div className="alert alert-danger py-2 px-3 small d-flex align-items-center gap-2 mb-3">
                      <i className="bi bi-exclamation-triangle-fill flex-shrink-0"></i>
                      <span>{editValidationError}</span>
                    </div>
                  )}

                  {/* Employee Identity Box */}
                  <div className="card bg-light border-0 p-3 rounded-2 mb-3">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                      <div>
                        <strong className="text-dark fs-6">{editingEmp.name}</strong>
                        <div className="text-muted small">
                          ID: <span className="font-monospace text-dark">{editingEmp.id}</span> • Department:{' '}
                          <span className="text-dark">{editingEmp.department}</span> • Status:{' '}
                          <span className="badge bg-secondary-subtle text-secondary">{editingEmp.employmentStatus}</span>
                        </div>
                      </div>
                      <div className="text-end">
                        <span className="text-muted small d-block">Current Salary:</span>
                        <strong className="text-dark font-monospace">{formatCurrency(editingEmp.monthlySalary)}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="row g-3">
                    {/* Position */}
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold text-secondary mb-1">
                        Position Title <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        id="input-edit-comp-position"
                        className="form-control form-control-sm"
                        value={editPosition}
                        onChange={(e) => setEditPosition(e.target.value)}
                        required
                      />
                    </div>

                    {/* Effective Date */}
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold text-secondary mb-1">
                        Effective Date <span className="text-danger">*</span>
                      </label>
                      <input
                        type="date"
                        id="input-edit-comp-effective-date"
                        className="form-control form-control-sm"
                        value={editEffectiveDate}
                        onChange={(e) => setEditEffectiveDate(e.target.value)}
                        required
                      />
                    </div>

                    {/* Salary Grade */}
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold text-secondary mb-1">
                        Salary Grade <span className="text-danger">*</span>
                      </label>
                      <select
                        id="select-edit-comp-sg"
                        className="form-select form-select-sm"
                        value={editSG}
                        onChange={(e) => handleEditSGChange(Number(e.target.value))}
                      >
                        {MOCK_SALARY_GRADE_TABLE.map((r) => (
                          <option key={r.grade} value={r.grade}>
                            SG {r.grade}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Salary Step */}
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold text-secondary mb-1">
                        Salary Step <span className="text-danger">*</span>
                      </label>
                      <select
                        id="select-edit-comp-step"
                        className="form-select form-select-sm"
                        value={editStep}
                        onChange={(e) => handleEditStepChange(Number(e.target.value))}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                          <option key={s} value={s}>
                            Step {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Monthly Basic Salary */}
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold text-secondary mb-1">
                        Monthly Basic Salary (₱) <span className="text-danger">*</span>
                      </label>
                      <input
                        type="number"
                        id="input-edit-comp-basic-salary"
                        className="form-control form-control-sm font-monospace fw-bold text-success"
                        value={editBasicSalary}
                        onChange={(e) => setEditBasicSalary(Number(e.target.value))}
                        required
                      />
                    </div>

                    {/* Reason for Adjustment */}
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold text-secondary mb-1">
                        Reason for Adjustment <span className="text-danger">*</span>
                      </label>
                      <select
                        id="select-edit-comp-reason"
                        className="form-select form-select-sm"
                        value={editReason}
                        onChange={(e) => setEditReason(e.target.value as CompensationChangeReason)}
                      >
                        <option value="Step Increase">Step Increase (Length of Service / Merit)</option>
                        <option value="Promotion">Promotion to Higher Position</option>
                        <option value="Position Change">Position Change / Reclassification</option>
                        <option value="Salary Adjustment">Salary Adjustment (DBM SSL Tranche / EO 64)</option>
                        <option value="Other Authorized Change">Other Authorized Change</option>
                      </select>
                    </div>

                    {/* Reference Document */}
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold text-secondary mb-1">
                        Authority / Reference Document
                      </label>
                      <input
                        type="text"
                        id="input-edit-comp-reference"
                        className="form-control form-control-sm"
                        placeholder="e.g. NOSI No. 2026-092 or CSC Appointment"
                        value={editReferenceDoc}
                        onChange={(e) => setEditReferenceDoc(e.target.value)}
                      />
                    </div>

                    {/* Notes */}
                    <div className="col-12">
                      <label className="form-label small fw-semibold text-secondary mb-1">
                        Remarks & Justification
                      </label>
                      <textarea
                        id="input-edit-comp-notes"
                        className="form-control form-control-sm"
                        rows={2}
                        placeholder="Additional notes for 201 personnel records file..."
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                      ></textarea>
                    </div>
                  </div>

                  {/* Real-time Recalculation Preview */}
                  <div className="p-3 bg-light rounded-2 border mt-3 small">
                    <div className="row g-2 text-center align-items-center">
                      <div className="col-4">
                        <span className="text-muted d-block text-[10px]">Previous Monthly:</span>
                        <strong className="text-secondary font-monospace">{formatCurrency(editingEmp.monthlySalary)}</strong>
                      </div>
                      <div className="col-4 border-start border-end">
                        <span className="text-muted d-block text-[10px]">New Monthly:</span>
                        <strong className="text-success font-monospace">{formatCurrency(editBasicSalary)}</strong>
                      </div>
                      <div className="col-4">
                        <span className="text-muted d-block text-[10px]">Variance:</span>
                        <span
                          className={`badge ${
                            editBasicSalary - editingEmp.monthlySalary >= 0
                              ? 'bg-success-subtle text-success'
                              : 'bg-danger-subtle text-danger'
                          }`}
                        >
                          {editBasicSalary - editingEmp.monthlySalary >= 0 ? '+' : ''}
                          {formatCurrency(editBasicSalary - editingEmp.monthlySalary)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Confirmation Step Prompt */}
                  {showConfirmSave && (
                    <div className="alert alert-warning py-2.5 px-3 mt-3 mb-0 small rounded-2">
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-question-circle-fill text-warning-emphasis fs-5 flex-shrink-0"></i>
                        <div>
                          <strong>Confirm Update:</strong> Are you sure you want to update compensation for{' '}
                          <strong>{editingEmp.name}</strong> to <strong>{formatCurrency(editBasicSalary)}</strong> effective{' '}
                          <strong>{editEffectiveDate}</strong>? This will create an audit history entry and update payroll references.
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="modal-footer bg-light py-2 px-4 border-top">
                  <button
                    type="button"
                    id="btn-cancel-edit-comp"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => {
                      setShowEditModal(false);
                      setShowConfirmSave(false);
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="btn-save-confirm-comp"
                    className="btn btn-success btn-sm shadow-xs fw-semibold px-3"
                  >
                    {showConfirmSave ? (
                      <>
                        <i className="bi bi-check2-circle me-1"></i> Confirm & Save Update
                      </>
                    ) : (
                      <>
                        <i className="bi bi-save me-1"></i> Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ASSIGN ALLOWANCE MODAL */}
      {/* ========================================================= */}
      {showAddAllowanceModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-3">
              <div className="modal-header bg-success text-white py-3 px-4">
                <h5 className="modal-title h6 fw-bold mb-0">
                  <i className="bi bi-shield-plus me-2"></i> Assign Employee Allowance
                </h5>
                <button
                  type="button"
                  id="btn-close-assign-alw-modal"
                  className="btn-close btn-close-white"
                  onClick={() => setShowAddAllowanceModal(false)}
                ></button>
              </div>

              <form onSubmit={handleSaveNewAllowance}>
                <div className="modal-body p-4 small space-y-3">
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-secondary mb-1">Target Employee</label>
                    <select
                      id="select-alw-emp-target"
                      className="form-select form-select-sm"
                      value={newAlwEmpId}
                      onChange={(e) => setNewAlwEmpId(e.target.value)}
                      required
                    >
                      {employeeList.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name} — {e.position} ({e.department})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold text-secondary mb-1">Allowance Type / Name</label>
                    <select
                      id="select-alw-type-name"
                      className="form-select form-select-sm"
                      value={newAlwName}
                      onChange={(e) => {
                        setNewAlwName(e.target.value);
                        if (e.target.value.includes('Hazard')) {
                          setNewAlwLegalBasis('RA 7305 Magna Carta for Public Health Workers');
                          setNewAlwAmount(5000);
                        } else if (e.target.value.includes('RATA')) {
                          setNewAlwLegalBasis('DBM NBC Representation & Transportation Circular');
                          setNewAlwAmount(5000);
                        } else if (e.target.value.includes('Subsistence')) {
                          setNewAlwLegalBasis('DOH AO 2016-0041 Statutory Daily Meal Entitlement');
                          setNewAlwAmount(1650);
                        }
                      }}
                    >
                      <option value="Magna Carta Hazard Allowance (High Risk)">Magna Carta Hazard Allowance (High Risk - 25%)</option>
                      <option value="Magna Carta Hazard Allowance (Moderate Risk)">Magna Carta Hazard Allowance (Moderate Risk - 15%)</option>
                      <option value="Subsistence & Laundry Allowance">Subsistence & Laundry Allowance (₱1,650/mo)</option>
                      <option value="Representation & Transportation Allowance (RATA)">Representation & Transportation Allowance (RATA)</option>
                      <option value="Radiation Hazard Allowance">Radiation Hazard Allowance (Radiology Team)</option>
                      <option value="Special Risk Allowance (SRA)">Special Risk Allowance (Infectious/Sanitarium)</option>
                      <option value="Emergency Room On-Call Hazard">Emergency Room On-Call Hazard</option>
                    </select>
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label fw-semibold text-secondary mb-1">Amount (₱)</label>
                      <input
                        type="number"
                        id="input-alw-amount"
                        className="form-control form-control-sm font-monospace fw-bold text-success"
                        value={newAlwAmount}
                        onChange={(e) => setNewAlwAmount(Number(e.target.value))}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold text-secondary mb-1">Frequency</label>
                      <select
                        id="select-alw-freq"
                        className="form-select form-select-sm"
                        value={newAlwFrequency}
                        onChange={(e) => setNewAlwFrequency(e.target.value as any)}
                      >
                        <option value="Monthly">Monthly</option>
                        <option value="Semi-Monthly">Semi-Monthly (Per Cut-off)</option>
                        <option value="Quarterly">Quarterly</option>
                        <option value="Annual">Annual</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold text-secondary mb-1">Legal Mandate / Basis</label>
                    <input
                      type="text"
                      id="input-alw-legal"
                      className="form-control form-control-sm"
                      value={newAlwLegalBasis}
                      onChange={(e) => setNewAlwLegalBasis(e.target.value)}
                    />
                  </div>
                </div>

                <div className="modal-footer bg-light py-2 px-4 border-top">
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setShowAddAllowanceModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" id="btn-save-allowance" className="btn btn-success btn-sm fw-semibold">
                    Assign Allowance
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ADD INCENTIVE MODAL */}
      {/* ========================================================= */}
      {showAddIncentiveModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-3">
              <div className="modal-header bg-primary text-white py-3 px-4">
                <h5 className="modal-title h6 fw-bold mb-0">
                  <i className="bi bi-gift me-2"></i> Configure Health Incentive Plan
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowAddIncentiveModal(false)}
                ></button>
              </div>

              <form onSubmit={handleSaveNewIncentive}>
                <div className="modal-body p-4 small space-y-3">
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-secondary mb-1">Incentive Program Name</label>
                    <input
                      type="text"
                      id="input-inc-name"
                      className="form-control form-control-sm"
                      placeholder="e.g. PhilHealth Capitation Duty Share"
                      value={newIncName}
                      onChange={(e) => setNewIncName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold text-secondary mb-1">Target Beneficiaries</label>
                    <input
                      type="text"
                      id="input-inc-beneficiaries"
                      className="form-control form-control-sm"
                      placeholder="e.g. Surgical and Critical Care Duty Personnel"
                      value={newIncBeneficiaries}
                      onChange={(e) => setNewIncBeneficiaries(e.target.value)}
                      required
                    />
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label fw-semibold text-secondary mb-1">Amount / Standard Unit (₱)</label>
                      <input
                        type="number"
                        id="input-inc-amount"
                        className="form-control form-control-sm font-monospace fw-bold text-primary"
                        value={newIncAmount}
                        onChange={(e) => setNewIncAmount(Number(e.target.value))}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold text-secondary mb-1">Frequency</label>
                      <select
                        id="select-inc-frequency"
                        className="form-select form-select-sm"
                        value={newIncFrequency}
                        onChange={(e) => setNewIncFrequency(e.target.value as any)}
                      >
                        <option value="Monthly">Monthly Disbursed</option>
                        <option value="Semi-Monthly">Semi-Monthly</option>
                        <option value="Annual">Annual (Year-End)</option>
                        <option value="One-Time">One-Time Milestone</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold text-secondary mb-1">Legal Mandate / Authority</label>
                    <input
                      type="text"
                      id="input-inc-legal"
                      className="form-control form-control-sm"
                      value={newIncLegalBasis}
                      onChange={(e) => setNewIncLegalBasis(e.target.value)}
                    />
                  </div>
                </div>

                <div className="modal-footer bg-light py-2 px-4 border-top">
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setShowAddIncentiveModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" id="btn-save-incentive" className="btn btn-primary btn-sm fw-semibold">
                    Save Incentive Plan
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
