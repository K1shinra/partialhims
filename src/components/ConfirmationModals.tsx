import React, { useState } from 'react';
import {
  X,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Calendar,
  Layers,
  ShieldAlert,
  Info,
  Clock,
  Play,
  LogOut,
  Building,
} from 'lucide-react';
import {
  AnomalyRecord,
  AnomalyReviewStatus,
  PayrollPeriod,
  PayrollStatus,
} from '../types';
import { formatPHP } from '../utils/payrollCalculator';

// 1. Process Payroll Modal
interface ProcessPayrollModalProps {
  isOpen: boolean;
  onClose: () => void;
  period: PayrollPeriod;
  onConfirm: () => void;
}

export const ProcessPayrollModal: React.FC<ProcessPayrollModalProps> = ({
  isOpen,
  onClose,
  period,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-slate-800 space-y-4 animate-in fade-in zoom-in-95 duration-100">
        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <Play className="w-6 h-6 ml-0.5" />
        </div>

        <div className="text-center space-y-1">
          <h3 className="text-lg font-bold text-slate-900">
            Process Semi-Monthly Payroll
          </h3>
          <p className="text-xs text-slate-500">
            Are you sure you want to run batch computation and heuristic anomaly analysis for{' '}
            <strong>{period.name}</strong>?
          </p>
        </div>

        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-slate-500">Hospital Cut-off:</span>
            <span className="font-semibold text-slate-800">{period.cutoffDate}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Scheduled Pay Date:</span>
            <span className="font-semibold text-slate-800">{period.payDate}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Staff Count:</span>
            <span className="font-semibold text-slate-800">
              {period.totalEmployees} Active Hospital Employees
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            id="btn-confirm-process-payroll"
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
          >
            Confirm & Process
          </button>
        </div>
      </div>
    </div>
  );
};

// 2. Approve Payroll Modal
interface ApprovePayrollModalProps {
  isOpen: boolean;
  onClose: () => void;
  period: PayrollPeriod;
  onConfirm: () => void;
}

export const ApprovePayrollModal: React.FC<ApprovePayrollModalProps> = ({
  isOpen,
  onClose,
  period,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-slate-800 space-y-4 animate-in fade-in zoom-in-95 duration-100">
        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>

        <div className="text-center space-y-1">
          <h3 className="text-lg font-bold text-slate-900">
            Authorize & Approve Payroll
          </h3>
          <p className="text-xs text-slate-600">
            &ldquo;Are you sure you want to approve this payroll? This action will mark the payroll as approved.&rdquo;
          </p>
        </div>

        <div className="bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-200 text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-emerald-900 font-medium">Period:</span>
            <span className="font-bold text-emerald-950">{period.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-emerald-900 font-medium">Total Net Disbursement:</span>
            <span className="font-extrabold text-emerald-700">
              {formatPHP(period.totalNetPay)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-emerald-900 font-medium">Authorizing Official:</span>
            <span className="font-semibold text-slate-800">
              Adelina Ramos, CPA (HR Administrator)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            id="btn-confirm-approve-payroll"
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
          >
            Yes, Approve Payroll
          </button>
        </div>
      </div>
    </div>
  );
};

// 3. Return for Correction Modal
interface ReturnCorrectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export const ReturnCorrectionModal: React.FC<ReturnCorrectionModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [reason, setReason] = useState(
    'Please verify ICU nursing overtime logs and correct missing PhilHealth deductions for casual laboratory personnel.'
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-slate-800 space-y-4 animate-in fade-in zoom-in-95 duration-100">
        <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
          <RotateCcw className="w-6 h-6" />
        </div>

        <div className="text-center space-y-1">
          <h3 className="text-lg font-bold text-slate-900">
            Return Payroll for Correction
          </h3>
          <p className="text-xs text-slate-500">
            This will mark the batch status back to <strong>Draft</strong> and notify the computation officers to make required adjustments.
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Reason for Return / Audit Findings *
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
            placeholder="Specify reason for returning..."
          />
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            id="btn-confirm-return-correction"
            type="button"
            onClick={() => {
              onConfirm(reason);
              onClose();
            }}
            className="flex-1 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition-colors"
          >
            Return to Draft
          </button>
        </div>
      </div>
    </div>
  );
};

// 4. Anomaly Details & Audit Modal
interface AnomalyDetailsModalProps {
  anomaly: AnomalyRecord | null;
  onClose: () => void;
  onUpdateStatus: (
    anomalyId: string,
    newStatus: AnomalyReviewStatus,
    resolutionNotes?: string
  ) => void;
  onNavigateToComputation: (employeeId: string) => void;
}

export const AnomalyDetailsModal: React.FC<AnomalyDetailsModalProps> = ({
  anomaly,
  onClose,
  onUpdateStatus,
  onNavigateToComputation,
}) => {
  const [resolutionNotes, setResolutionNotes] = useState('');

  if (!anomaly) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 text-slate-800 space-y-4 animate-in fade-in zoom-in-95 duration-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-100 text-amber-900 rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                AI Payroll Anomaly Inspection
              </span>
              <h3 className="text-base font-bold text-slate-900">
                {anomaly.anomalyType} ({anomaly.id})
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Staff & Metric Comparison */}
        <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">
              Employee Name & ID:
            </span>
            <span className="font-bold text-slate-900">
              {anomaly.employeeName}
            </span>
            <span className="text-slate-500 font-mono block">
              {anomaly.employeeId}
            </span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">
              Department & Position:
            </span>
            <span className="font-semibold text-slate-800">
              {anomaly.department}
            </span>
            <span className="text-slate-500 block">{anomaly.position}</span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">
              Detected Calculation:
            </span>
            <span className="font-bold text-rose-700">
              {anomaly.detectedValue}
            </span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">
              Expected Reference Base:
            </span>
            <span className="font-semibold text-slate-800">
              {anomaly.expectedValue}
            </span>
          </div>
        </div>

        {/* Description & AI Recommendation */}
        <div className="space-y-2 text-xs">
          <div>
            <span className="font-bold text-slate-800">Audit Finding:</span>
            <p className="text-slate-600 mt-0.5">{anomaly.description}</p>
          </div>

          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900">
            <span className="font-bold flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              <span>AI Recommendation:</span>
            </span>
            <p className="text-emerald-950">{anomaly.aiRecommendation}</p>
          </div>
        </div>

        {/* Resolution Notes Input */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            HR Resolution Notes / Verification Action
          </label>
          <input
            type="text"
            placeholder="e.g. Verified emergency overtime endorsement from Nursing Service Division"
            value={resolutionNotes}
            onChange={(e) => setResolutionNotes(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Mandatory Disclaimer */}
        <p className="text-[11px] text-slate-400 italic">
          * &ldquo;AI provides recommendations only. Final payroll decisions remain with authorized HR personnel.&rdquo;
        </p>

        {/* Actions Footer */}
        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigateToComputation(anomaly.employeeId);
            }}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Open Payroll Worksheet →
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onUpdateStatus(
                  anomaly.id,
                  'Under Review',
                  resolutionNotes || 'Marked under active review by HR'
                );
                onClose();
              }}
              className="px-3 py-2 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-lg border border-amber-300 transition-colors"
            >
              Mark Under Review
            </button>

            <button
              type="button"
              onClick={() => {
                onUpdateStatus(
                  anomaly.id,
                  'Resolved',
                  resolutionNotes || 'HR verified and resolved'
                );
                onClose();
              }}
              className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
            >
              Resolve Anomaly
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// 5. Create Payroll Period Modal
interface CreatePeriodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreatePeriod: (newPeriod: PayrollPeriod) => void;
}

export const CreatePeriodModal: React.FC<CreatePeriodModalProps> = ({
  isOpen,
  onClose,
  onCreatePeriod,
}) => {
  const [name, setName] = useState('September 1–15, 2026');
  const [startDate, setStartDate] = useState('2026-09-01');
  const [endDate, setEndDate] = useState('2026-09-15');
  const [cutoffDate, setCutoffDate] = useState('2026-09-15');
  const [payDate, setPayDate] = useState('2026-09-20');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `PP-${startDate.slice(0, 7).replace('-', '')}A`;
    const newPeriod: PayrollPeriod = {
      id,
      name,
      startDate,
      endDate,
      cutoffDate,
      payDate,
      status: 'Draft',
      totalEmployees: 12,
      totalGrossPay: 340000,
      totalDeductions: 54000,
      totalNetPay: 286000,
      anomaliesCount: 0,
    };
    onCreatePeriod(newPeriod);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-slate-800 space-y-4 animate-in fade-in zoom-in-95 duration-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-700" />
            <h3 className="text-base font-bold text-slate-900">
              Create New Payroll Cut-off Period
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Period Name / Label *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Start Date *
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                End Date *
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Cut-off Date *
              </label>
              <input
                type="date"
                required
                value={cutoffDate}
                onChange={(e) => setCutoffDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Pay Date (Disbursement) *
              </label>
              <input
                type="date"
                required
                value={payDate}
                onChange={(e) => setPayDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              id="btn-save-new-period"
              type="submit"
              className="flex-1 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
            >
              Create Period
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 6. Placeholder Module Notice Modal
interface PlaceholderModalProps {
  moduleName: string | null;
  onClose: () => void;
}

export const PlaceholderModal: React.FC<PlaceholderModalProps> = ({
  moduleName,
  onClose,
}) => {
  if (!moduleName) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-slate-800 space-y-4 animate-in fade-in zoom-in-95 duration-100">
        <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
          <Layers className="w-6 h-6" />
        </div>

        <div className="text-center space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Hospital System Module
          </div>
          <h3 className="text-lg font-bold text-slate-900">{moduleName}</h3>
          <p className="text-xs text-slate-500">
            Per system scope instructions, this module is an integrated navigation placeholder for the 5-module Hospital Operations Suite. Active development is focused on the <strong>Payroll Management Module</strong>.
          </p>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 text-center">
          Dr. Jose N. Rodriguez Memorial Hospital and Sanitarium
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 rounded-lg transition-colors"
        >
          Return to Payroll Management
        </button>
      </div>
    </div>
  );
};

// 7. Logout Modal
interface LogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const LogoutModal: React.FC<LogoutModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-slate-800 space-y-4 animate-in fade-in zoom-in-95 duration-100">
        <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <LogOut className="w-6 h-6 ml-0.5" />
        </div>

        <div className="text-center space-y-1">
          <h3 className="text-base font-bold text-slate-900">
            Sign Out of Payroll System
          </h3>
          <p className="text-xs text-slate-500">
            Are you sure you want to end your active session as <strong>HR Administrator</strong>?
          </p>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};
