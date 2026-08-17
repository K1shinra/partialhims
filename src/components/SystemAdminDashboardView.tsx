import React, { useState } from 'react';
import {
  Server,
  Shield,
  Activity,
  Database,
  Cpu,
  Lock,
  UserCheck,
  AlertTriangle,
  FileText,
  KeyRound,
  RefreshCw,
  Sliders,
  CheckCircle2,
  XCircle,
  Download,
  Users,
  Search,
  Plus,
  Terminal,
  Settings,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { AuthUser } from '../types';
import { DEMO_ACCOUNTS } from '../auth';

interface SystemAdminDashboardViewProps {
  currentUser: AuthUser;
  onNavigateToSettings: () => void;
  onNavigateToAnomalies: () => void;
  onNavigateToAnalytics: () => void;
  onAddToast?: (type: 'success' | 'error' | 'info' | 'warning', title: string, message: string) => void;
}

export const SystemAdminDashboardView: React.FC<SystemAdminDashboardViewProps> = ({
  currentUser,
  onNavigateToSettings,
  onNavigateToAnomalies,
  onNavigateToAnalytics,
  onAddToast,
}) => {
  // Search state for users
  const [userSearch, setUserSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'users' | 'audit' | 'rates' | 'health'>('users');

  // Statutory parameters state for quick simulation
  const [philhealthRate, setPhilhealthRate] = useState('5.0');
  const [gsisRate, setGsisRate] = useState('9.0');
  const [pagibigCap, setPagibigCap] = useState('200.00');

  // Audit log mock state
  const [auditLogs, setAuditLogs] = useState([
    {
      id: 'AUD-9921',
      timestamp: '2026-08-17 05:41:12',
      actor: 'Adelina Ramos, CPA (HR Administrator)',
      action: 'BATCH_COMPUTATION_EXECUTED',
      module: 'Payroll Engine',
      ip: '192.168.10.42 (Tala HR Network)',
      severity: 'Info',
    },
    {
      id: 'AUD-9920',
      timestamp: '2026-08-17 05:38:00',
      actor: 'Ana Patricia Reyes, CPA (Finance Officer)',
      action: 'PAYROLL_DISBURSEMENT_APPROVED',
      module: 'Finance & Bank Advice',
      ip: '192.168.10.89 (Finance VLAN)',
      severity: 'Success',
    },
    {
      id: 'AUD-9919',
      timestamp: '2026-08-17 05:22:45',
      actor: 'System AI Engine',
      action: 'ANOMALY_OVERTIME_DETECTED',
      module: 'AI Diagnostics',
      ip: '127.0.0.1 (Internal Service)',
      severity: 'Warning',
    },
    {
      id: 'AUD-9918',
      timestamp: '2026-08-17 04:55:10',
      actor: 'Mark Lester Bautista, MIT (System Admin)',
      action: 'SECURITY_SETTINGS_UPDATED',
      module: 'MIS RBAC',
      ip: '192.168.10.12 (MIS Terminal)',
      severity: 'Info',
    },
  ]);

  const handleSaveRates = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAddToast) {
      onAddToast(
        'success',
        'Statutory Engine Updated',
        `PhilHealth (${philhealthRate}%), GSIS (${gsisRate}%), and Pag-IBIG cap (₱${pagibigCap}) applied across all calculation algorithms.`
      );
    }
  };

  const handleCreateBackup = () => {
    const backupData = {
      hospital: 'Dr. Jose N. Rodriguez Memorial Hospital and Sanitarium',
      exportDate: new Date().toISOString(),
      systemVersion: 'v2.4-production',
      database: 'Hospital Payroll & Benefits Schema v3.1',
      accountsCount: DEMO_ACCOUNTS.length,
      auditLogsCount: auditLogs.length,
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DJNRMHS_MIS_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);

    if (onAddToast) {
      onAddToast('success', 'Database Snapshot Created', 'Encrypted system state backup exported successfully.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: MIS & IT Administration Hub */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 rounded-2xl p-6 text-white shadow-lg border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-800 border-2 border-emerald-500/40 flex items-center justify-center text-emerald-400 text-2xl font-bold shadow-md shadow-black/80 flex-shrink-0">
              <Server className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  MIS & System Administration Center
                </h1>
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                  Full Root Privileges
                </span>
                <span className="bg-slate-800 text-slate-300 text-xs px-2 py-0.5 rounded-md font-mono">
                  v2.4-STABLE
                </span>
              </div>
              <p className="text-sm text-slate-300">
                Dr. Jose N. Rodriguez Memorial Hospital and Sanitarium (Tala) Management Information System
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-400">
                <span>Admin: <strong className="text-emerald-300">{currentUser.employeeName}</strong></span>
                <span>•</span>
                <span>Session: <strong className="text-slate-200">Active (Secure HTTPS)</strong></span>
                <span>•</span>
                <span>Audit Engine: <strong className="text-emerald-400">Real-Time Logging</strong></span>
              </div>
            </div>
          </div>

          {/* Action Hub */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button
              type="button"
              onClick={handleCreateBackup}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-emerald-950/60"
            >
              <Download className="w-4 h-4" />
              Export DB Snapshot
            </button>
            <button
              type="button"
              onClick={onNavigateToSettings}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl border border-slate-700 transition-colors"
            >
              <Settings className="w-4 h-4 text-emerald-400" />
              Statutory Settings
            </button>
          </div>
        </div>
      </div>

      {/* System Infrastructure Telemetry Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Core System Status */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              System Uptime
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight mb-1">
            99.98%
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>Hospital Node Servers</span>
            <span className="text-emerald-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Healthy
            </span>
          </div>
        </div>

        {/* Database Integrity */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Database Latency
            </span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Database className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight mb-1">
            18 ms
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>PostgreSQL & Sessions</span>
            <span className="text-indigo-600 font-medium">Synced</span>
          </div>
        </div>

        {/* Active Accounts & RBAC */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Provisioned Accounts
            </span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight mb-1">
            {DEMO_ACCOUNTS.length} Roles
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>5 Primary RBAC Tiers</span>
            <span className="text-emerald-600 font-semibold">2FA Enabled</span>
          </div>
        </div>

        {/* AI Diagnostics Engine */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              AI Anomaly Guard
            </span>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
              <Cpu className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight mb-1">
            Active
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>Anomaly Model v1.9</span>
            <button
              type="button"
              onClick={onNavigateToAnomalies}
              className="text-rose-600 font-bold hover:underline"
            >
              Diagnostics →
            </button>
          </div>
        </div>
      </div>

      {/* Admin Module Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-6 pt-4 flex items-center gap-6 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'users'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            User Management & RBAC Roles ({DEMO_ACCOUNTS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'audit'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Security & Audit Trail Feed
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rates')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'rates'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Statutory Calculation Matrix
          </button>
        </div>

        <div className="p-6">
          {/* Tab 1: User Accounts Table */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search accounts by role, username, or employee name..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (onAddToast) onAddToast('info', 'Account Creation', 'Account provisioning wizard opened.');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Hospital Account
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">User & ID</th>
                      <th className="py-3 px-4">Role Assigned</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Accessible Views</th>
                      <th className="py-3 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {DEMO_ACCOUNTS.filter(
                      (acc) =>
                        acc.employeeName.toLowerCase().includes(userSearch.toLowerCase()) ||
                        acc.role.toLowerCase().includes(userSearch.toLowerCase()) ||
                        acc.username.toLowerCase().includes(userSearch.toLowerCase())
                    ).map((acc) => (
                      <tr key={acc.username} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{acc.employeeName}</div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            user: <span className="text-emerald-700 font-semibold">{acc.username}</span> | ID: {acc.employeeId}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            acc.role === 'HR Administrator'
                              ? 'bg-emerald-100 text-emerald-800'
                              : acc.role === 'Finance Officer'
                              ? 'bg-indigo-100 text-indigo-800'
                              : acc.role === 'HR Staff'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-800'
                          }`}>
                            {acc.role}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-700 font-medium">{acc.department}</td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1 max-w-md">
                            {acc.accessibleViews.slice(0, 4).map((v) => (
                              <span key={v} className="bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded text-[10px]">
                                {v}
                              </span>
                            ))}
                            {acc.accessibleViews.length > 4 && (
                              <span className="text-[10px] text-slate-400 font-semibold">
                                +{acc.accessibleViews.length - 4} more
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 2: Security & Audit Trail */}
          {activeTab === 'audit' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Hospital Security Audit Trail</h3>
                  <p className="text-xs text-slate-500">Immutable chronological event logs from all clinical and administrative workstations</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (onAddToast) onAddToast('info', 'Logs Refreshed', 'Real-time telemetry updated.');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 px-3 py-1.5 rounded-lg"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh
                </button>
              </div>

              <div className="space-y-2.5">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-slate-400">{log.id}</span>
                        <span className="font-bold text-slate-900">{log.action}</span>
                        <span className={`px-2 py-0.2 rounded text-[9px] font-bold ${
                          log.severity === 'Success'
                            ? 'bg-emerald-100 text-emerald-800'
                            : log.severity === 'Warning'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {log.severity}
                        </span>
                      </div>
                      <p className="text-slate-600">
                        Actor: <strong className="text-slate-800">{log.actor}</strong> • Module: <strong className="text-slate-700">{log.module}</strong>
                      </p>
                    </div>
                    <div className="text-right sm:border-l sm:border-slate-200 sm:pl-4">
                      <span className="font-mono text-slate-500 block">{log.timestamp}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{log.ip}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: Statutory Matrix Simulator */}
          {activeTab === 'rates' && (
            <div className="space-y-5 max-w-2xl">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Philippine Statutory Rates & Contribution Engine</h3>
                <p className="text-xs text-slate-500">
                  Configure real-time formulas for Republic Acts, GSIS, PhilHealth Circulars, and BIR TRAIN Law tables.
                </p>
              </div>

              <form onSubmit={handleSaveRates} className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-xs font-bold text-slate-800 block">PhilHealth Premium Rate (%)</label>
                      <span className="text-[11px] text-slate-500">Universal Health Care Act 2026</span>
                    </div>
                    <input
                      type="number"
                      step="0.1"
                      value={philhealthRate}
                      onChange={(e) => setPhilhealthRate(e.target.value)}
                      className="w-24 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-right text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                    <div>
                      <label className="text-xs font-bold text-slate-800 block">GSIS Personal Share Rate (%)</label>
                      <span className="text-[11px] text-slate-500">Republic Act 8291 (9.0% Employee / 12.0% Employer)</span>
                    </div>
                    <input
                      type="number"
                      step="0.1"
                      value={gsisRate}
                      onChange={(e) => setGsisRate(e.target.value)}
                      className="w-24 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-right text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                    <div>
                      <label className="text-xs font-bold text-slate-800 block">Pag-IBIG / HDMF Maximum Monthly Cap (₱)</label>
                      <span className="text-[11px] text-slate-500">HDMF Circular 460 Standard Contribution Cap</span>
                    </div>
                    <input
                      type="number"
                      step="50"
                      value={pagibigCap}
                      onChange={(e) => setPagibigCap(e.target.value)}
                      className="w-24 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-right text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Save & Apply to Payroll Engine
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
