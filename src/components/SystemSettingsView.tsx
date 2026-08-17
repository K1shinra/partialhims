import React, { useState } from 'react';
import {
  Settings,
  Building,
  Shield,
  Save,
  RotateCcw,
  Download,
  CheckCircle2,
  FileText,
  AlertTriangle,
  Lock,
  Database,
  Layers,
  Hospital,
  DollarSign,
  Cpu,
} from 'lucide-react';
import { DEFAULT_HOSPITAL_SETTINGS, MOCK_AUDIT_LOGS } from '../mockData';
import { HospitalSystemSettings, AuditLogItem } from '../types';

interface SystemSettingsViewProps {
  onAddToast?: (type: 'success' | 'warning' | 'error' | 'info', title: string, message: string) => void;
}

export const SystemSettingsView: React.FC<SystemSettingsViewProps> = ({ onAddToast }) => {
  const [settings, setSettings] = useState<HospitalSystemSettings>(DEFAULT_HOSPITAL_SETTINGS);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(MOCK_AUDIT_LOGS);
  const [activeTab, setActiveTab] = useState<'profile' | 'statutory' | 'magna-carta' | 'audit-logs'>('profile');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const newLog: AuditLogItem = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Adelina Ramos, CPA (HR Head)',
      action: 'System Configuration Updated',
      module: 'System Settings',
      details: 'Updated statutory contribution rates and hospital disbursement parameters.',
      severity: 'success',
    };
    setAuditLogs([newLog, ...auditLogs]);
    if (onAddToast) {
      onAddToast('success', 'Settings Saved', 'Hospital system configuration and statutory rates updated.');
    }
  };

  const handleExportBackup = () => {
    const backupData = {
      exportedAt: new Date().toISOString(),
      hospital: settings,
      auditLogs,
      version: 'DJNRMHS-2.4-PROD',
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DJNRMHS_Hospital_Config_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    if (onAddToast) {
      onAddToast('info', 'Backup Generated', 'Configuration snapshot exported to JSON file.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                System Settings & Institutional Configuration
              </h1>
              <span className="bg-slate-100 text-slate-700 text-xs font-semibold px-2 py-0.5 rounded-full border border-slate-200">
                Admin Console
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              DOH Facility Metadata, Statutory Contribution Matrices, RA 7305 Magna Carta Rules, & Audit Logs
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportBackup}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium px-3 py-2 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Config JSON</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'profile'
              ? 'border-emerald-600 text-emerald-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Hospital className="w-4 h-4" />
          <span>Hospital Profile & Accounts</span>
        </button>

        <button
          onClick={() => setActiveTab('statutory')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'statutory'
              ? 'border-emerald-600 text-emerald-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>Statutory Deductions (PhilHealth, GSIS, HDMF)</span>
        </button>

        <button
          onClick={() => setActiveTab('magna-carta')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'magna-carta'
              ? 'border-emerald-600 text-emerald-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Magna Carta (RA 7305) Rates</span>
        </button>

        <button
          onClick={() => setActiveTab('audit-logs')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'audit-logs'
              ? 'border-emerald-600 text-emerald-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>System Audit Trail ({auditLogs.length})</span>
        </button>
      </div>

      {/* FORM WRAPPER */}
      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* TAB 1: HOSPITAL PROFILE */}
        {activeTab === 'profile' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
              DOH Hospital Institutional Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hospital Official Name</label>
                <input
                  type="text"
                  value={settings.hospitalName}
                  onChange={(e) => setSettings({ ...settings, hospitalName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">DOH Facility Code</label>
                <input
                  type="text"
                  value={settings.facilityCode}
                  onChange={(e) => setSettings({ ...settings, facilityCode: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Accreditation Level</label>
                <input
                  type="text"
                  value={settings.hospitalLevel}
                  onChange={(e) => setSettings({ ...settings, hospitalLevel: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hospital TIN</label>
                <input
                  type="text"
                  value={settings.tinNumber}
                  onChange={(e) => setSettings({ ...settings, tinNumber: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Land Bank of the Philippines (LBP) Disbursing Account No.
                </label>
                <input
                  type="text"
                  value={settings.lbpDisbursingAccount}
                  onChange={(e) => setSettings({ ...settings, lbpDisbursingAccount: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  PhilHealth Hospital Provider Accreditation ID
                </label>
                <input
                  type="text"
                  value={settings.philhealthAccreditation}
                  onChange={(e) => setSettings({ ...settings, philhealthAccreditation: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Facility Address</label>
                <input
                  type="text"
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STATUTORY DEDUCTIONS */}
        {activeTab === 'statutory' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
              Philippine Statutory Contribution Parameters (2026 Mandate)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-600" />
                  <span className="font-bold text-slate-800">PhilHealth Mandate</span>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Premium Rate (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={settings.philhealthRatePercent}
                    onChange={(e) => setSettings({ ...settings, philhealthRatePercent: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Split 50/50 Employee/Employer</p>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Salary Floor (₱)</label>
                  <input
                    type="number"
                    value={settings.philhealthSalaryFloor}
                    onChange={(e) => setSettings({ ...settings, philhealthSalaryFloor: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Salary Cap (₱)</label>
                  <input
                    type="number"
                    value={settings.philhealthSalaryCap}
                    onChange={(e) => setSettings({ ...settings, philhealthSalaryCap: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-mono"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-blue-600" />
                  <span className="font-bold text-slate-800">GSIS / Government</span>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Employee Share (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={settings.gsisEmployeeRate}
                    onChange={(e) => setSettings({ ...settings, gsisEmployeeRate: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Life and Retirement Premium</p>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Employer (Govt) Share (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={settings.gsisEmployerRate}
                    onChange={(e) => setSettings({ ...settings, gsisEmployerRate: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-mono"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-purple-600" />
                  <span className="font-bold text-slate-800">Pag-IBIG / HDMF</span>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Monthly Mandatory (₱)</label>
                  <input
                    type="number"
                    value={settings.pagIbigMonthlyStandard}
                    onChange={(e) => setSettings({ ...settings, pagIbigMonthlyStandard: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Standard member savings</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MAGNA CARTA RULES */}
        {activeTab === 'magna-carta' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
              Public Health Worker (RA 7305) Statutory Allowance Rates
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block font-semibold text-slate-700">Hazard High Risk (ICU/ER/TB) %</label>
                <input
                  type="number"
                  value={settings.hazardHighRiskRate}
                  onChange={(e) => setSettings({ ...settings, hazardHighRiskRate: Number(e.target.value) })}
                  className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 font-mono"
                />
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block font-semibold text-slate-700">Hazard Medium Risk (Lab/Pharma) %</label>
                <input
                  type="number"
                  value={settings.hazardMedRiskRate}
                  onChange={(e) => setSettings({ ...settings, hazardMedRiskRate: Number(e.target.value) })}
                  className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 font-mono"
                />
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block font-semibold text-slate-700">Hazard Low Risk (Offices) %</label>
                <input
                  type="number"
                  value={settings.hazardLowRiskRate}
                  onChange={(e) => setSettings({ ...settings, hazardLowRiskRate: Number(e.target.value) })}
                  className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 font-mono"
                />
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block font-semibold text-slate-700">Subsistence Allowance Daily Rate (₱)</label>
                <input
                  type="number"
                  value={settings.subsistenceDailyRate}
                  onChange={(e) => setSettings({ ...settings, subsistenceDailyRate: Number(e.target.value) })}
                  className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 font-mono"
                />
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block font-semibold text-slate-700">Laundry Allowance Monthly Rate (₱)</label>
                <input
                  type="number"
                  value={settings.laundryMonthlyRate}
                  onChange={(e) => setSettings({ ...settings, laundryMonthlyRate: Number(e.target.value) })}
                  className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 font-mono"
                />
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block font-semibold text-slate-700">Night Shift Differential Rate (%)</label>
                <input
                  type="number"
                  value={settings.nightDiffRate}
                  onChange={(e) => setSettings({ ...settings, nightDiffRate: Number(e.target.value) })}
                  className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: AUDIT LOGS */}
        {activeTab === 'audit-logs' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800">Hospital System Security & Audit Trail</h2>
              <span className="text-[11px] text-slate-400 font-mono">Immutable Compliance Log</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Timestamp & Log ID</th>
                    <th className="px-4 py-3">User / Sentinel Actor</th>
                    <th className="px-4 py-3">Module</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                        {log.timestamp}
                        <div className="text-[10px] text-slate-400">{log.id}</div>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">{log.user}</td>
                      <td className="px-4 py-3">
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px]">
                          {log.module}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{log.action}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-md text-[11px]">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Save Button Bar */}
        {activeTab !== 'audit-logs' && (
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="submit"
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-5 py-2.5 rounded-lg shadow-sm transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save Institutional Settings</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
};
