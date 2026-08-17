import React, { useState } from 'react';
import {
  Sparkles,
  AlertTriangle,
  ShieldAlert,
  Info,
  CheckCircle2,
  Filter,
  Eye,
  Check,
  RotateCcw,
  ArrowRight,
  User,
  Clock,
  Briefcase,
  AlertCircle,
} from 'lucide-react';
import {
  AnomalyRecord,
  AnomalyReviewStatus,
  AnomalySeverity,
  PayrollPeriod,
} from '../types';

interface PayrollAnomaliesViewProps {
  currentPeriod: PayrollPeriod;
  anomalies: AnomalyRecord[];
  onOpenAnomalyModal: (anomaly: AnomalyRecord) => void;
  onUpdateAnomalyStatus: (
    anomalyId: string,
    newStatus: AnomalyReviewStatus,
    resolutionNotes?: string
  ) => void;
}

export const PayrollAnomaliesView: React.FC<PayrollAnomaliesViewProps> = ({
  currentPeriod,
  anomalies,
  onOpenAnomalyModal,
  onUpdateAnomalyStatus,
}) => {
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const filteredAnomalies = anomalies.filter((a) => {
    const matchSeverity =
      severityFilter === 'All' || a.severity === severityFilter;
    const matchStatus = statusFilter === 'All' || a.reviewStatus === statusFilter;
    return matchSeverity && matchStatus;
  });

  const getSeverityBadgeClass = (severity: AnomalySeverity) => {
    switch (severity) {
      case 'High':
        return 'bg-rose-100 text-rose-800 border-rose-300 font-bold';
      case 'Medium':
        return 'bg-amber-100 text-amber-900 border-amber-300 font-semibold';
      case 'Low':
        return 'bg-blue-100 text-blue-800 border-blue-300 font-medium';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusBadgeClass = (status: AnomalyReviewStatus) => {
    switch (status) {
      case 'Resolved':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Reviewed':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Under Review':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Pending':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header & AI Mandate Alert */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-700" />
              <span>AI Anomaly Simulation</span>
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Dr. Jose N. Rodriguez Memorial Hospital and Sanitarium
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1">
            Payroll Anomaly Detection & AI Audit
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Automated heuristic pattern detection for duplicate payouts, excessive overtime, step deviations, and missing statutory contributions.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 px-3.5 py-2 rounded-lg border border-slate-200">
          <span>Active Flagged:</span>
          <span className="font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
            {anomalies.filter((a) => a.reviewStatus !== 'Resolved').length} Unresolved
          </span>
        </div>
      </div>

      {/* 2. Mandatory Institutional AI Disclaimer (As specified in prompt) */}
      <div className="bg-slate-900 text-slate-200 rounded-xl p-4 sm:p-5 border border-slate-800 shadow-sm flex items-start gap-3">
        <div className="p-2 bg-emerald-600 text-white rounded-lg flex-shrink-0 mt-0.5">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-white tracking-tight">
            Institutional Policy & Governance Notice
          </h4>
          <p className="text-xs text-slate-300 font-medium mt-1 leading-relaxed">
            &ldquo;AI provides recommendations only. Final payroll decisions remain with authorized HR personnel.&rdquo;
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            The AI engine scans payroll registers for statistical variances against DOH Salary Standardization rates, CSC attendance regulations, and RA 7305 Magna Carta thresholds. AI never automatically approves or rejects payouts.
          </p>
        </div>
      </div>

      {/* 3. Filters & Summary counts */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Filter Severity:</span>
          </div>

          <select
            id="filter-anomaly-severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="All">All Severities</option>
            <option value="High">High Severity</option>
            <option value="Medium">Medium Severity</option>
            <option value="Low">Low Severity</option>
          </select>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 ml-2">
            <span>Status:</span>
          </div>

          <select
            id="filter-anomaly-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Under Review">Under Review</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Showing {filteredAnomalies.length} of {anomalies.length} anomaly records
        </div>
      </div>

      {/* 4. Anomaly Alert Cards List */}
      <div className="space-y-4">
        {filteredAnomalies.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-xs">
            No anomalies found matching the selected filter criteria.
          </div>
        ) : (
          filteredAnomalies.map((anom) => (
            <div
              key={anom.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all space-y-4"
            >
              {/* Top Banner inside Card */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-amber-100 text-amber-900 rounded-md">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      AI Payroll Anomaly Alert • {anom.id}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">
                      {anom.anomalyType}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full border ${getSeverityBadgeClass(
                      anom.severity
                    )}`}
                  >
                    Severity: {anom.severity}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full border font-bold ${getStatusBadgeClass(
                      anom.reviewStatus
                    )}`}
                  >
                    Status: {anom.reviewStatus}
                  </span>
                </div>
              </div>

              {/* Employee & Value Comparison Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs bg-slate-50 p-3.5 rounded-lg border border-slate-200/80">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">
                    Affected Staff
                  </span>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">
                    {anom.employeeName}
                  </div>
                  <div className="text-[11px] text-slate-600">
                    ID: <span className="font-mono">{anom.employeeId}</span> • {anom.department}
                  </div>
                  <div className="text-[11px] text-slate-500">{anom.position}</div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">
                    Detected Value in Batch
                  </span>
                  <div className="font-bold text-rose-700 mt-0.5">
                    {anom.detectedValue}
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block mt-2">
                    Expected / Standard Baseline
                  </span>
                  <div className="font-medium text-slate-700">
                    {anom.expectedValue}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">
                    Period & Cut-off
                  </span>
                  <div className="font-semibold text-slate-800 mt-0.5">
                    {anom.periodName}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    System Record Ref: {anom.payrollRecordId}
                  </div>
                </div>
              </div>

              {/* Description & AI Recommendation */}
              <div className="space-y-2 text-xs">
                <div>
                  <span className="font-bold text-slate-800">Anomaly Context:</span>{' '}
                  <span className="text-slate-600">{anom.description}</span>
                </div>

                <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg text-emerald-900 flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">AI Recommended Action:</span>{' '}
                    <span>{anom.aiRecommendation}</span>
                  </div>
                </div>
              </div>

              {/* Actions Toolbar */}
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="text-[11px] text-slate-500">
                  {anom.reviewedBy ? (
                    <span>
                      Reviewed by: <strong>{anom.reviewedBy}</strong> on{' '}
                      {anom.reviewedAt}
                    </span>
                  ) : (
                    <span>Awaiting HR Action</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id={`btn-view-details-${anom.id}`}
                    type="button"
                    onClick={() => onOpenAnomalyModal(anom)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-300 transition-colors"
                  >
                    View Full Details & Audit
                  </button>

                  {anom.reviewStatus !== 'Resolved' ? (
                    <button
                      id={`btn-resolve-${anom.id}`}
                      type="button"
                      onClick={() =>
                        onUpdateAnomalyStatus(
                          anom.id,
                          'Resolved',
                          'HR confirmed and adjusted payroll calculation.'
                        )
                      }
                      className="px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Mark as Resolved</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Anomaly Resolved</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
