import React, { useState, useMemo } from 'react';
import {
  Users,
  Calendar,
  CreditCard,
  TrendingDown,
  Wallet,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Plus,
  Play,
  Save,
  Filter,
  Eye,
  Edit3,
  FileText,
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  RefreshCw,
  Download,
} from 'lucide-react';
import {
  Department,
  EmploymentStatus,
  PayrollPeriod,
  PayrollRecord,
  PayrollStatus,
} from '../types';
import { formatPHP } from '../utils/payrollCalculator';

interface PayrollDashboardProps {
  currentPeriod: PayrollPeriod;
  records: PayrollRecord[];
  onOpenCreatePeriod: () => void;
  onOpenProcessPayroll: () => void;
  onOpenReviewPayroll: () => void;
  onSelectEmployeeForComputation: (employeeId: string) => void;
  onViewPayslip: (record: PayrollRecord) => void;
  onViewAnomaly: (anomalyId: string) => void;
  onNavigateToAnomalies: () => void;
  onSaveDraftBatch: () => void;
}

export const PayrollDashboard: React.FC<PayrollDashboardProps> = ({
  currentPeriod,
  records,
  onOpenCreatePeriod,
  onOpenProcessPayroll,
  onOpenReviewPayroll,
  onSelectEmployeeForComputation,
  onViewPayslip,
  onViewAnomaly,
  onNavigateToAnomalies,
  onSaveDraftBatch,
}) => {
  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [employmentFilter, setEmploymentFilter] = useState<string>('All');

  // Sorting
  const [sortField, setSortField] = useState<keyof PayrollRecord>('employeeName');
  const [sortAsc, setSortAsc] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filtered & Sorted Records
  const filteredRecords = useMemo(() => {
    return records
      .filter((rec) => {
        const matchesSearch =
          rec.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          rec.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          rec.position.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesDept =
          departmentFilter === 'All' || rec.department === departmentFilter;
        const matchesStatus =
          statusFilter === 'All' || rec.status === statusFilter;
        const matchesEmployment =
          employmentFilter === 'All' || rec.employmentStatus === employmentFilter;

        return matchesSearch && matchesDept && matchesStatus && matchesEmployment;
      })
      .sort((a, b) => {
        let valA: any = a[sortField];
        let valB: any = b[sortField];

        if (typeof valA === 'string') {
          valA = valA.toLowerCase();
          valB = (valB || '').toLowerCase();
        }

        if (valA < valB) return sortAsc ? -1 : 1;
        if (valA > valB) return sortAsc ? 1 : -1;
        return 0;
      });
  }, [
    records,
    searchTerm,
    departmentFilter,
    statusFilter,
    employmentFilter,
    sortField,
    sortAsc,
  ]);

  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredRecords.slice(start, start + itemsPerPage);
  }, [filteredRecords, currentPage]);

  const handleSort = (field: keyof PayrollRecord) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  // Metrics computation for active period
  const totalEmployees = records.length;
  const totalGross = records.reduce((acc, r) => acc + r.grossPay, 0);
  const totalDeductions = records.reduce((acc, r) => acc + r.totalDeductions, 0);
  const totalNet = records.reduce((acc, r) => acc + r.netPay, 0);
  const pendingCount = records.filter(
    (r) => r.status === 'Draft' || r.status === 'Pending'
  ).length;
  const approvedCount = records.filter((r) => r.status === 'Approved').length;
  const anomaliesCount = records.filter((r) => r.hasAnomaly).length;

  const getStatusBadgeClass = (status: PayrollStatus) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'For Review':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Anomaly Detected':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'Draft':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      case 'Processing':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Rejected':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Hospital Payroll Period Banner & Action Bar */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                Active Payroll Period
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Code: {currentPeriod.id}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {currentPeriod.name}
            </h2>
            <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-600 mt-2">
              <span className="flex items-center gap-1.5 font-medium">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <strong>Cut-off:</strong> {currentPeriod.cutoffDate}
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <strong>Disbursement Pay Date:</strong> {currentPeriod.payDate}
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1.5">
                <strong>Status:</strong>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold border ${getStatusBadgeClass(
                    currentPeriod.status
                  )}`}
                >
                  {currentPeriod.status}
                </span>
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0">
            <button
              id="btn-create-period"
              onClick={onOpenCreatePeriod}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-300 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-slate-600" />
              <span>Create Period</span>
            </button>

            <button
              id="btn-save-draft"
              onClick={onSaveDraftBatch}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 rounded-lg border border-slate-300 transition-colors"
            >
              <Save className="w-3.5 h-3.5 text-slate-600" />
              <span>Save Draft</span>
            </button>

            <button
              id="btn-process-payroll"
              onClick={onOpenProcessPayroll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-900 rounded-lg shadow-xs transition-colors"
            >
              <Play className="w-3.5 h-3.5 text-emerald-400" />
              <span>Process Payroll</span>
            </button>

            <button
              id="btn-review-payroll"
              onClick={onOpenReviewPayroll}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
            >
              <FileCheck className="w-4 h-4" />
              <span>Review Payroll</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. AI Anomaly Simulation Alert Banner (if anomalies exist) */}
      {anomaliesCount > 0 && (
        <div className="bg-amber-50/90 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-500 text-white rounded-lg flex-shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-amber-900">
                  AI Payroll Anomaly Detection: {anomaliesCount} records flagged
                </h4>
                <span className="text-[10px] uppercase font-bold bg-amber-200 text-amber-900 px-1.5 py-0.2 rounded">
                  Requires HR Review
                </span>
              </div>
              <p className="text-xs text-amber-800 mt-0.5">
                AI simulations detected unusual overtime hours, missing statutory deductions, or salary step variances in the current batch.
              </p>
            </div>
          </div>
          <button
            id="btn-inspect-anomalies"
            onClick={onNavigateToAnomalies}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-900 bg-amber-200/90 hover:bg-amber-300 rounded-lg border border-amber-400 transition-colors flex-shrink-0 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-800" />
            <span>Inspect AI Anomalies →</span>
          </button>
        </div>
      )}

      {/* 3. Eight Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Employees */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Total Employees
            </p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
              {totalEmployees}
            </h3>
            <p className="text-[11px] text-emerald-700 font-semibold mt-1">
              100% active staff roster
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Current Period */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Current Period
            </p>
            <h3 className="text-lg font-bold text-slate-900 mt-1 truncate max-w-[170px]">
              {currentPeriod.name}
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Pay Date: {currentPeriod.payDate}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: Total Gross Pay */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Total Gross Pay
            </p>
            <h3 className="text-xl font-bold text-slate-900 mt-1">
              {formatPHP(totalGross)}
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Basic + OT + Hazard + Allowances
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        {/* Card 4: Total Deductions */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Total Deductions
            </p>
            <h3 className="text-xl font-bold text-slate-900 mt-1">
              {formatPHP(totalDeductions)}
            </h3>
            <p className="text-[11px] text-rose-600 font-medium mt-1">
              Statutory + Tax + Absences
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        {/* Card 5: Total Net Pay */}
        <div className="bg-white rounded-xl border border-emerald-300 p-4 flex items-center justify-between shadow-xs bg-gradient-to-br from-emerald-50/30 to-white">
          <div>
            <p className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
              Total Net Pay
            </p>
            <h3 className="text-xl font-extrabold text-emerald-700 mt-1">
              {formatPHP(totalNet)}
            </h3>
            <p className="text-[11px] text-slate-600 font-medium mt-1">
              Gross minus Total Deductions
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        {/* Card 6: Pending Payroll */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Pending Records
            </p>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1">
              {pendingCount}
            </h3>
            <p className="text-[11px] text-amber-600 font-medium mt-1">
              Awaiting calculation or review
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Card 7: Approved Payroll */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Approved Payroll
            </p>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1">
              {approvedCount}
            </h3>
            <p className="text-[11px] text-emerald-600 font-medium mt-1">
              Ready for bank disbursement
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Card 8: Payroll Anomalies */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Payroll Anomalies
            </p>
            <h3 className="text-2xl font-extrabold text-rose-600 mt-1">
              {anomaliesCount}
            </h3>
            <p className="text-[11px] text-rose-600 font-semibold mt-1">
              AI verification flags
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 4. Employee Payroll Table Section */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table Header & Filters */}
        <div className="p-4 sm:p-5 border-b border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Employee Payroll Register
              </h3>
              <p className="text-xs text-slate-500">
                Dr. Jose N. Rodriguez Memorial Hospital and Sanitarium • Cut-off: {currentPeriod.name}
              </p>
            </div>
            <div className="text-xs font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              Showing {filteredRecords.length} of {records.length} records
            </div>
          </div>

          {/* Filter Controls Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search name or ID..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>

            {/* Department Filter */}
            <div>
              <select
                id="filter-department"
                value={departmentFilter}
                onChange={(e) => {
                  setDepartmentFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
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

            {/* Employment Status Filter */}
            <div>
              <select
                id="filter-employment"
                value={employmentFilter}
                onChange={(e) => {
                  setEmploymentFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              >
                <option value="All">All Employment Types</option>
                <option value="Regular">Regular</option>
                <option value="Casual">Casual</option>
                <option value="Contractual">Contractual</option>
                <option value="Job Order">Job Order</option>
                <option value="Locum">Locum</option>
              </select>
            </div>

            {/* Payroll Status Filter */}
            <div className="flex gap-2">
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              >
                <option value="All">All Payroll Statuses</option>
                <option value="For Review">For Review</option>
                <option value="Anomaly Detected">Anomaly Detected</option>
                <option value="Draft">Draft</option>
                <option value="Approved">Approved</option>
              </select>

              {(searchTerm ||
                departmentFilter !== 'All' ||
                statusFilter !== 'All' ||
                employmentFilter !== 'All') && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setDepartmentFilter('All');
                    setStatusFilter('All');
                    setEmploymentFilter('All');
                    setCurrentPage(1);
                  }}
                  className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap"
                  title="Reset filters"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50/80 text-slate-700 font-semibold border-b border-slate-200 uppercase tracking-wider text-[10px]">
              <tr>
                <th
                  className="py-3 px-4 cursor-pointer hover:bg-slate-100"
                  onClick={() => handleSort('employeeId')}
                >
                  <div className="flex items-center gap-1">
                    <span>Emp ID</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  className="py-3 px-4 cursor-pointer hover:bg-slate-100"
                  onClick={() => handleSort('employeeName')}
                >
                  <div className="flex items-center gap-1">
                    <span>Employee Name & Position</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  className="py-3 px-3 cursor-pointer hover:bg-slate-100"
                  onClick={() => handleSort('department')}
                >
                  <div className="flex items-center gap-1">
                    <span>Department</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Basic Pay</th>
                <th className="py-3 px-3 text-right">OT / Hazard</th>
                <th
                  className="py-3 px-3 text-right cursor-pointer hover:bg-slate-100"
                  onClick={() => handleSort('grossPay')}
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Gross Pay</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  className="py-3 px-3 text-right cursor-pointer hover:bg-slate-100"
                  onClick={() => handleSort('totalDeductions')}
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Deductions</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  className="py-3 px-3 text-right cursor-pointer hover:bg-slate-100"
                  onClick={() => handleSort('netPay')}
                >
                  <div className="flex items-center justify-end gap-1">
                    <span className="text-emerald-800 font-bold">Net Pay</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-3 px-3 text-center">Payroll Status</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {paginatedRecords.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-slate-500">
                    No employee payroll records match the filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedRecords.map((rec) => {
                  const allowancesTotal =
                    rec.earnings.hazardPay +
                    rec.earnings.subsistenceLaundryAllowance +
                    rec.earnings.otherAllowances;

                  return (
                    <tr
                      key={rec.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-800 text-[11px]">
                        {rec.employeeId}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">
                          {rec.employeeName}
                        </div>
                        <div className="text-[11px] text-slate-500 leading-tight">
                          {rec.position}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="font-medium text-slate-700">
                          {rec.department}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {rec.employmentStatus}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-right font-medium">
                        {formatPHP(rec.earnings.basicPay)}
                      </td>

                      <td className="py-3.5 px-3 text-right text-slate-600">
                        <div>
                          {rec.earnings.overtimePay > 0
                            ? `OT: ${formatPHP(rec.earnings.overtimePay)}`
                            : '—'}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Haz: {formatPHP(rec.earnings.hazardPay)}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-right font-semibold text-slate-800">
                        {formatPHP(rec.grossPay)}
                      </td>

                      <td className="py-3.5 px-3 text-right text-rose-600 font-medium">
                        -{formatPHP(rec.totalDeductions)}
                      </td>

                      <td className="py-3.5 px-3 text-right font-bold text-emerald-700">
                        {formatPHP(rec.netPay)}
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusBadgeClass(
                            rec.status
                          )}`}
                        >
                          {rec.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {rec.hasAnomaly && rec.anomalyId && (
                            <button
                              id={`btn-anomaly-${rec.id}`}
                              onClick={() => onViewAnomaly(rec.anomalyId!)}
                              className="p-1 text-amber-700 hover:bg-amber-100 rounded transition-colors"
                              title="Inspect AI Anomaly"
                            >
                              <AlertTriangle className="w-4 h-4 text-amber-600" />
                            </button>
                          )}

                          <button
                            id={`btn-compute-${rec.id}`}
                            onClick={() =>
                              onSelectEmployeeForComputation(rec.employeeId)
                            }
                            className="p-1 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded transition-colors"
                            title="Edit / View Computation"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          <button
                            id={`btn-payslip-${rec.id}`}
                            onClick={() => onViewPayslip(rec)}
                            className="p-1 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
                            title="View Employee Payslip"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Footer */}
        <div className="p-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div>
            Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
            {Math.min(currentPage * itemsPerPage, filteredRecords.length)} of{' '}
            {filteredRecords.length} records
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded-lg text-xs font-semibold ${
                  currentPage === page
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
