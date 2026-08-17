import React, { useState } from 'react';
import {
  HeartPulse,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  Users,
  Shield,
  Clock,
  Download,
  Stethoscope,
  Activity,
  Heart,
  ChevronRight,
  Info,
} from 'lucide-react';
import { EmployeeBenefitEnrollment, HmoTier, DependentInfo } from '../types';
import { MOCK_BENEFIT_ENROLLMENTS, MOCK_EMPLOYEES } from '../mockData';

interface HmoBenefitsViewProps {
  onAddToast?: (type: 'success' | 'warning' | 'error' | 'info', title: string, message: string) => void;
}

export const HmoBenefitsView: React.FC<HmoBenefitsViewProps> = ({ onAddToast }) => {
  const [enrollments, setEnrollments] = useState<EmployeeBenefitEnrollment[]>(MOCK_BENEFIT_ENROLLMENTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'roster' | 'ape-tracker' | 'plans-summary'>('roster');

  // Selected Enrollment for viewing dependents
  const [selectedEnrollment, setSelectedEnrollment] = useState<EmployeeBenefitEnrollment | null>(null);

  // New Dependent Modal
  const [showAddDependentModal, setShowAddDependentModal] = useState(false);
  const [newDepName, setNewDepName] = useState('');
  const [newDepRel, setNewDepRel] = useState<'Spouse' | 'Child' | 'Parent'>('Spouse');
  const [newDepDob, setNewDepDob] = useState('1990-01-01');
  const [newDepPhilHealth, setNewDepPhilHealth] = useState('');

  // Enroll New Staff Modal
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState(MOCK_EMPLOYEES[0]?.id || '');
  const [selectedTier, setSelectedTier] = useState<HmoTier>('Clinical Comprehensive');

  const filteredEnrollments = enrollments.filter((e) => {
    const matchesSearch =
      e.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.hmoCardNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTier = tierFilter === 'All' || e.hmoTier === tierFilter;
    return matchesSearch && matchesTier;
  });

  const totalMBLAllocated = enrollments.reduce((acc, e) => acc + e.maximumBenefitLimit, 0);
  const totalMBLUtilized = enrollments.reduce((acc, e) => acc + e.utilizedAmount, 0);
  const apeCompletedCount = enrollments.filter((e) => e.apeStatus.includes('Completed')).length;
  const totalDependentsCount = enrollments.reduce((acc, e) => acc + e.dependents.length, 0);

  const handleAddDependent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnrollment) return;

    const newDep: DependentInfo = {
      id: `DEP-${Date.now()}`,
      fullName: newDepName,
      relationship: newDepRel,
      birthDate: newDepDob,
      philhealthNo: newDepPhilHealth || undefined,
    };

    const updated = {
      ...selectedEnrollment,
      dependents: [...selectedEnrollment.dependents, newDep],
    };

    setEnrollments((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    setSelectedEnrollment(updated);
    setShowAddDependentModal(false);
    setNewDepName('');
    if (onAddToast) {
      onAddToast('success', 'Dependent Enrolled', `${newDep.fullName} added to ${selectedEnrollment.employeeName}'s plan.`);
    }
  };

  const handleEnrollStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = MOCK_EMPLOYEES.find((e) => e.id === selectedStaffId);
    if (!emp) return;

    const mbl = selectedTier === 'Executive Gold' ? 300000 : selectedTier === 'Clinical Comprehensive' ? 250000 : 150000;

    const newRecord: EmployeeBenefitEnrollment = {
      id: `BEN-${String(enrollments.length + 1).padStart(3, '0')}`,
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.department,
      position: emp.position,
      hmoTier: selectedTier,
      hmoCardNumber: `MAXI-DJN-994012-${String(enrollments.length + 1).padStart(2, '0')}`,
      maximumBenefitLimit: mbl,
      utilizedAmount: 0,
      dependents: [],
      inHousePrivilegeStatus: 'Active',
      gsisMbpStatus: 'Active Enrolled',
      pagIbigHousingLoanActive: false,
      apeStatus: 'Scheduled',
      lastApeDate: new Date().toISOString().split('T')[0],
    };

    setEnrollments([newRecord, ...enrollments]);
    setShowEnrollModal(false);
    if (onAddToast) {
      onAddToast('success', 'HMO Enrolled', `${emp.name} enrolled in ${selectedTier} plan.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                HMO & Hospital Benefits Administration
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Group Health Plans, Maximum Benefit Limits (MBL), Dependents Roster, & Annual Wellness Screenings
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowEnrollModal(true)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Enroll Employee in HMO</span>
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Total MBL Pool Coverage</span>
            <Shield className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-800 font-mono">
            ₱{totalMBLAllocated.toLocaleString()}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 inline-block">
            Across {enrollments.length} Active Staff
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">MBL Utilization Rate</span>
            <Activity className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-blue-700">
            {((totalMBLUtilized / (totalMBLAllocated || 1)) * 100).toFixed(1)}%
          </p>
          <span className="text-[11px] text-slate-500 mt-1 inline-block">
            ₱{totalMBLUtilized.toLocaleString()} Disbursed
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Declared Dependents</span>
            <Users className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{totalDependentsCount}</p>
          <span className="text-[11px] text-purple-600 font-medium mt-1 inline-block">
            Spouses, Children & Parents
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">APE & TB Screen Completed</span>
            <Stethoscope className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-800">
            {apeCompletedCount} / {enrollments.length}
          </p>
          <span className="text-[11px] text-emerald-600 font-medium mt-1 inline-block">
            Fit to Work Certified
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('roster')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'roster'
              ? 'border-emerald-600 text-emerald-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Staff HMO Roster & Dependents</span>
        </button>

        <button
          onClick={() => setActiveTab('ape-tracker')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'ape-tracker'
              ? 'border-emerald-600 text-emerald-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Stethoscope className="w-4 h-4" />
          <span>Annual Physical Exam (APE) & Sanitarium Screening</span>
        </button>

        <button
          onClick={() => setActiveTab('plans-summary')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'plans-summary'
              ? 'border-emerald-600 text-emerald-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Hospital Benefit Tiers & In-House Care Perks</span>
        </button>
      </div>

      {/* TAB 1: ROSTER */}
      {activeTab === 'roster' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search staff or HMO card #..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto text-xs">
              <span className="text-slate-500">Plan Tier:</span>
              <select
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none"
              >
                <option value="All">All Tiers</option>
                <option value="Executive Gold">Executive Gold (₱300k)</option>
                <option value="Clinical Comprehensive">Clinical Comprehensive (₱250k)</option>
                <option value="General Hospital Care">General Hospital Care (₱150k)</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[10px] tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Employee & Card #</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">HMO Tier & Limit</th>
                    <th className="px-4 py-3">Utilization Tracker</th>
                    <th className="px-4 py-3">Dependents</th>
                    <th className="px-4 py-3">In-House Tala Care</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEnrollments.map((enr) => {
                    const percentUsed = Math.round((enr.utilizedAmount / enr.maximumBenefitLimit) * 100);
                    return (
                      <tr key={enr.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3 font-medium">
                          <div className="font-semibold text-slate-800">{enr.employeeName}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{enr.hmoCardNumber}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-slate-700">{enr.department}</span>
                          <div className="text-[10px] text-slate-400">{enr.position}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              enr.hmoTier === 'Executive Gold'
                                ? 'bg-amber-100 text-amber-800'
                                : enr.hmoTier === 'Clinical Comprehensive'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {enr.hmoTier}
                          </span>
                          <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                            MBL: ₱{enr.maximumBenefitLimit.toLocaleString()}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                            <span className="text-slate-500">₱{enr.utilizedAmount.toLocaleString()} used</span>
                            <span className="font-bold text-slate-700">{percentUsed}%</span>
                          </div>
                          <div className="w-32 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                percentUsed > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${Math.min(100, percentUsed)}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 font-semibold px-2 py-0.5 rounded text-[11px]">
                            <Users className="w-3 h-3" />
                            {enr.dependents.length} enrolled
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            50% Lab & Free Consult
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setSelectedEnrollment(enr)}
                            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded transition-colors"
                          >
                            Manage Dependents
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: APE & SANITARIUM TRACKER */}
      {activeTab === 'ape-tracker' && (
        <div className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200/80 p-4 rounded-xl flex items-start gap-3 text-xs text-emerald-900">
            <Info className="w-5 h-5 text-emerald-700 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">
                DJNRMHS Annual Physical Exam (APE) & Occupational Health Screening
              </p>
              <p className="text-emerald-800 mt-1">
                In compliance with DOH hospital accreditation and occupational safety standards, all staff assigned to clinical wards (Tala Sanitarium Isolation, ICU, ER, Lab) are mandated to complete annual chest X-ray, complete blood count (CBC), hepatitis panel, and TB screening.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Employee Name</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Last APE Date</th>
                    <th className="px-4 py-3">Screening Status</th>
                    <th className="px-4 py-3">Required Screening Panel</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enrollments.map((enr) => (
                    <tr key={enr.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {enr.employeeName}
                        <div className="text-[10px] text-slate-400 font-normal">{enr.position}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{enr.department}</td>
                      <td className="px-4 py-3 font-mono text-slate-600">{enr.lastApeDate || 'Pending'}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            enr.apeStatus.includes('Completed')
                              ? 'bg-emerald-100 text-emerald-800'
                              : enr.apeStatus.includes('Pending')
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {enr.apeStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-slate-600">
                        Chest X-Ray, CBC, Urinalysis, Hepatitis B Titer, ECG
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => {
                            setEnrollments((prev) =>
                              prev.map((item) =>
                                item.id === enr.id
                                  ? { ...item, apeStatus: 'Completed (Fit to Work)', lastApeDate: new Date().toISOString().split('T')[0] }
                                  : item
                              )
                            );
                            if (onAddToast) {
                              onAddToast('success', 'APE Certified', `${enr.employeeName} marked as Fit to Work.`);
                            }
                          }}
                          className="text-xs font-medium text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded"
                        >
                          Validate / Complete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PLANS & PERKS SUMMARY */}
      {activeTab === 'plans-summary' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-xl border border-amber-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                Tier 1
              </span>
              <span className="font-mono font-bold text-slate-800 text-sm">₱300,000 MBL</span>
            </div>
            <h3 className="font-bold text-slate-800 text-base">Executive Gold Plan</h3>
            <p className="text-xs text-slate-500">
              For Medical Specialists, Medical Center Chief, and Executive Division Heads.
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
              <li>✓ Suite & Private room accommodation</li>
              <li>✓ 100% Specialist consultation coverage</li>
              <li>✓ Full coverage for declared dependents</li>
              <li>✓ Comprehensive Executive Checkup (ECU)</li>
            </ul>
          </div>

          <div className="bg-white rounded-xl border border-blue-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded">
                Tier 2
              </span>
              <span className="font-mono font-bold text-slate-800 text-sm">₱250,000 MBL</span>
            </div>
            <h3 className="font-bold text-slate-800 text-base">Clinical Comprehensive</h3>
            <p className="text-xs text-slate-500">
              For Staff Nurses, Pharmacists, MedTechs, and Radiologic Technologists.
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
              <li>✓ Semi-private room hospital stay</li>
              <li>✓ Outpatient lab & diagnostic rider</li>
              <li>✓ In-hospital emergency treatment coverage</li>
              <li>✓ Dependent hospitalization subsidy</li>
            </ul>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                Tier 3
              </span>
              <span className="font-mono font-bold text-slate-800 text-sm">₱150,000 MBL</span>
            </div>
            <h3 className="font-bold text-slate-800 text-base">General Hospital Care</h3>
            <p className="text-xs text-slate-500">
              For Contractual, Job Order, and Administrative Support personnel.
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
              <li>✓ Ward room hospitalization</li>
              <li>✓ 50% discount on DJNRMHS in-house lab tests</li>
              <li>✓ Free OPD consultations at Tala Clinic</li>
              <li>✓ Annual chest X-ray & wellness check</li>
            </ul>
          </div>
        </div>
      )}

      {/* MANAGE DEPENDENTS MODAL */}
      {selectedEnrollment && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-bold text-slate-800 text-sm">
                  Dependents Roster — {selectedEnrollment.employeeName}
                </h2>
                <p className="text-[11px] text-slate-400">{selectedEnrollment.position} • {selectedEnrollment.hmoCardNumber}</p>
              </div>
              <button
                onClick={() => setSelectedEnrollment(null)}
                className="text-slate-400 hover:text-slate-600 text-lg leading-none"
              >
                ×
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-700">Enrolled Dependents ({selectedEnrollment.dependents.length})</span>
                <button
                  type="button"
                  onClick={() => setShowAddDependentModal(true)}
                  className="flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Dependent</span>
                </button>
              </div>

              {selectedEnrollment.dependents.length === 0 ? (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center text-xs text-slate-500">
                  No dependents currently enrolled. Click "Add Dependent" above.
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {selectedEnrollment.dependents.map((dep) => (
                    <div key={dep.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                      <div>
                        <div className="font-semibold text-slate-800">{dep.fullName}</div>
                        <div className="text-[11px] text-slate-500">
                          {dep.relationship} • Born {dep.birthDate}
                        </div>
                      </div>
                      {dep.philhealthNo && (
                        <span className="text-[10px] font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                          PHIC: {dep.philhealthNo}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedEnrollment(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD DEPENDENT SUB-MODAL */}
      {showAddDependentModal && (
        <div className="fixed inset-0 bg-black/70 z-60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-3">
            <h3 className="font-bold text-slate-800 text-xs">Add New Family Dependent</h3>
            <form onSubmit={handleAddDependent} className="space-y-2.5 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Maria Clara Santos Jr."
                  value={newDepName}
                  onChange={(e) => setNewDepName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Relationship</label>
                <select
                  value={newDepRel}
                  onChange={(e) => setNewDepRel(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5"
                >
                  <option value="Spouse">Spouse</option>
                  <option value="Child">Child (Below 21 yrs)</option>
                  <option value="Parent">Parent (Senior Citizen)</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={newDepDob}
                  onChange={(e) => setNewDepDob(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">PhilHealth Number (Optional)</label>
                <input
                  type="text"
                  placeholder="12-998201948-5"
                  value={newDepPhilHealth}
                  onChange={(e) => setNewDepPhilHealth(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddDependentModal(false)}
                  className="px-3 py-1 text-slate-600 border border-slate-200 rounded text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 bg-emerald-600 text-white font-semibold rounded text-xs"
                >
                  Save Dependent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ENROLL NEW STAFF MODAL */}
      {showEnrollModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-bold text-slate-800 text-sm">Enroll Staff in Hospital Group Health Plan</h2>
              <button
                onClick={() => setShowEnrollModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg leading-none"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleEnrollStaff} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Hospital Employee</label>
                <select
                  value={selectedStaffId}
                  onChange={(e) => setSelectedStaffId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                >
                  {MOCK_EMPLOYEES.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.position} ({emp.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">HMO Plan Tier</label>
                <select
                  value={selectedTier}
                  onChange={(e) => setSelectedTier(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                >
                  <option value="Executive Gold">Executive Gold (₱300,000 MBL)</option>
                  <option value="Clinical Comprehensive">Clinical Comprehensive (₱250,000 MBL)</option>
                  <option value="General Hospital Care">General Hospital Care (₱150,000 MBL)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEnrollModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-xs"
                >
                  Enroll Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
