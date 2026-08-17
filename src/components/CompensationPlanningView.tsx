import React, { useState } from 'react';
import {
  Award,
  Calculator,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  TrendingUp,
  ShieldCheck,
  FileSpreadsheet,
  Download,
  AlertCircle,
  Building2,
  DollarSign,
  ChevronRight,
  Info,
} from 'lucide-react';
import { CompensationProposal, Department, SalaryGradeRow } from '../types';
import { MOCK_SALARY_GRADE_TABLE, MOCK_COMPENSATION_PROPOSALS, MOCK_EMPLOYEES } from '../mockData';

interface CompensationPlanningViewProps {
  onAddProposal?: (proposal: CompensationProposal) => void;
}

export const CompensationPlanningView: React.FC<CompensationPlanningViewProps> = () => {
  const [activeTab, setActiveTab] = useState<'proposals' | 'matrix' | 'simulator' | 'magna-carta'>('proposals');
  const [proposals, setProposals] = useState<CompensationProposal[]>(MOCK_COMPENSATION_PROPOSALS);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState<string>('All');
  
  // New Proposal Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState(MOCK_EMPLOYEES[0]?.id || '');
  const [newPropReason, setNewPropReason] = useState<'Length of Service' | 'Meritorious Performance' | 'DBM SSL Tranche Update' | 'Promotion'>('Length of Service');
  const [newPropSG, setNewPropSG] = useState(15);
  const [newPropStep, setNewPropStep] = useState(2);
  const [newPropSalary, setNewPropSalary] = useState(35400);
  const [newPropEffectiveDate, setNewPropEffectiveDate] = useState('2026-09-01');
  const [newHazardPercent, setNewHazardPercent] = useState(25);

  // SSL Matrix Filter
  const [matrixSearch, setMatrixSearch] = useState('');

  // Tranche Simulation State
  const [simPercentIncrease, setSimPercentIncrease] = useState(5.0);
  const [simTargetGroup, setSimTargetGroup] = useState<'All' | 'Clinical' | 'Non-Clinical'>('All');

  // Magna Carta Calculator State
  const [mcMonthlyBasic, setMcMonthlyBasic] = useState(45000);
  const [mcRiskTier, setMcRiskTier] = useState<number>(25); // 25% high risk
  const [mcYearsOfService, setMcYearsOfService] = useState(10); // 2 x 5% = 10%
  const [mcNightDiffHours, setMcNightDiffHours] = useState(24);

  // Filtered proposals
  const filteredProposals = proposals.filter((p) => {
    const matchesSearch =
      p.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = filterDepartment === 'All' || p.department === filterDepartment;
    return matchesSearch && matchesDept;
  });

  const handleApproveProposal = (id: string) => {
    setProposals((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, status: 'Approved by Medical Center Chief' } : p
      )
    );
  };

  const handleCreateProposal = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = MOCK_EMPLOYEES.find((e) => e.id === selectedEmpId);
    if (!emp) return;

    const newProp: CompensationProposal = {
      id: `COMP-2026-${String(proposals.length + 1).padStart(3, '0')}`,
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.department,
      position: emp.position,
      currentSalaryGrade: 15,
      currentStep: 1,
      currentSalary: emp.monthlySalary,
      proposedSalaryGrade: Number(newPropSG),
      proposedStep: Number(newPropStep),
      proposedSalary: Number(newPropSalary),
      reason: newPropReason,
      effectiveDate: newPropEffectiveDate,
      status: 'Pending HR Review',
      hazardPayPercent: newHazardPercent,
      subsistenceAllowance: 1500,
      laundryAllowance: 150,
      longevityPay: Math.round(Number(newPropSalary) * 0.05),
    };

    setProposals([newProp, ...proposals]);
    setShowAddModal(false);
  };

  // Magna Carta computations
  const mcHazardPay = Math.round(mcMonthlyBasic * (mcRiskTier / 100));
  const mcSubsistence = 1500;
  const mcLaundry = 150;
  const mcLongevityPay = Math.round(mcMonthlyBasic * (Math.floor(mcYearsOfService / 5) * 0.05));
  const mcHourlyRate = mcMonthlyBasic / 22 / 8;
  const mcNightDiffPay = Math.round(mcHourlyRate * 0.1 * mcNightDiffHours);
  const mcTotalPackage = mcMonthlyBasic + mcHazardPay + mcSubsistence + mcLaundry + mcLongevityPay + mcNightDiffPay;

  // Tranche Simulation Calculations
  const currentTotalPayroll = proposals.reduce((acc, p) => acc + p.currentSalary, 0) * 8.5; // Scaled estimate
  const projectedPayroll = currentTotalPayroll * (1 + simPercentIncrease / 100);
  const budgetVariance = projectedPayroll - currentTotalPayroll;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                  Compensation Planning & Step Increments
                </h1>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                DOH Salary Standardization Law (SSL) Matrix, Magna Carta RA 7305 Benefits, & Step Merit Planning
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Step / Promotion Proposal</span>
          </button>
        </div>
      </div>

      {/* Metric Quick Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Pending Step Proposals</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-slate-800">
            {proposals.filter((p) => p.status === 'Pending HR Review').length}
          </p>
          <span className="text-[11px] text-amber-600 font-medium mt-1 inline-block">
            Requires HR Endorsement
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Approved Increment Value</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-slate-800">
            ₱
            {proposals
              .filter((p) => p.status.includes('Approved') || p.status === 'Implemented')
              .reduce((acc, p) => acc + (p.proposedSalary - p.currentSalary), 0)
              .toLocaleString()}
            /mo
          </p>
          <span className="text-[11px] text-emerald-600 font-medium mt-1 inline-block">
            +3.4% Average Merit Growth
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Magna Carta Coverage</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-800">100% Active</p>
          <span className="text-[11px] text-slate-500 mt-1 inline-block">
            Hazard, Subsistence & Laundry
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">DBM SSL Tranche</span>
            <Building2 className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="text-2xl font-bold text-slate-800">Tranche 4</p>
          <span className="text-[11px] text-slate-500 mt-1 inline-block">
            DOH Circular 2024 Compliance
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('proposals')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'proposals'
              ? 'border-emerald-600 text-emerald-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Step Increment Proposals ({proposals.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('matrix')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'matrix'
              ? 'border-emerald-600 text-emerald-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>DOH Salary Grade Matrix (SG 1–33)</span>
        </button>

        <button
          onClick={() => setActiveTab('magna-carta')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'magna-carta'
              ? 'border-emerald-600 text-emerald-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Magna Carta (RA 7305) Benefits Calculator</span>
        </button>

        <button
          onClick={() => setActiveTab('simulator')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'simulator'
              ? 'border-emerald-600 text-emerald-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>DBM SSL Tranche Simulator</span>
        </button>
      </div>

      {/* TAB 1: STEP INCREMENT PROPOSALS */}
      {activeTab === 'proposals' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search staff name or position..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-xs text-slate-500">Department:</span>
              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="All">All Departments</option>
                <option value="Nursing">Nursing</option>
                <option value="Medical Services">Medical Services</option>
                <option value="Pharmacy">Pharmacy</option>
                <option value="Laboratory">Laboratory</option>
                <option value="Radiology">Radiology</option>
                <option value="Administration">Administration</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[10px] tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Proposal ID & Staff</th>
                    <th className="px-4 py-3">Department & Position</th>
                    <th className="px-4 py-3">Current Grade/Step</th>
                    <th className="px-4 py-3">Proposed Grade/Step</th>
                    <th className="px-4 py-3">Monthly Variance</th>
                    <th className="px-4 py-3">Basis / Reason</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProposals.map((prop) => {
                    const diff = prop.proposedSalary - prop.currentSalary;
                    return (
                      <tr key={prop.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3 font-medium">
                          <div className="font-semibold text-slate-800">{prop.employeeName}</div>
                          <div className="text-[11px] text-slate-400">{prop.id} • {prop.employeeId}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-medium text-slate-700">{prop.position}</span>
                          <div className="text-[11px] text-slate-500">{prop.department}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-mono text-slate-700">SG {prop.currentSalaryGrade} Step {prop.currentStep}</div>
                          <div className="text-[11px] text-slate-500">₱{prop.currentSalary.toLocaleString()}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-mono font-semibold text-emerald-700">
                            SG {prop.proposedSalaryGrade} Step {prop.proposedStep}
                          </div>
                          <div className="text-[11px] font-semibold text-emerald-800">
                            ₱{prop.proposedSalary.toLocaleString()}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                            +₱{diff.toLocaleString()}
                          </span>
                          <div className="text-[10px] text-slate-400 mt-0.5">Eff: {prop.effectiveDate}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-slate-600 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                            {prop.reason}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              prop.status === 'Implemented'
                                ? 'bg-emerald-100 text-emerald-800'
                                : prop.status.includes('Approved')
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {prop.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {prop.status === 'Pending HR Review' ? (
                            <button
                              onClick={() => handleApproveProposal(prop.id)}
                              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded transition-colors"
                            >
                              Endorse / Approve
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400">Processed</span>
                          )}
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

      {/* TAB 2: DOH SALARY MATRIX */}
      {activeTab === 'matrix' && (
        <div className="space-y-4">
          <div className="bg-emerald-50/80 border border-emerald-200/80 p-3.5 rounded-xl flex items-center justify-between text-xs text-emerald-900">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-emerald-700 flex-shrink-0" />
              <span>
                Standard Salary Matrix under <strong>DOH Hospital Salary Standardization Law (SSL) Tranche 4</strong>. Rates apply to regular, permanent, and plantilla hospital personnel.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Filter salary grade or title..."
                value={matrixSearch}
                onChange={(e) => setMatrixSearch(e.target.value)}
                className="bg-white border border-emerald-300 rounded px-2 py-1 text-xs text-slate-800 focus:outline-none"
              />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="px-3 py-3">Salary Grade</th>
                    <th className="px-3 py-3">Sample Positions (DJNRMHS)</th>
                    <th className="px-3 py-3">Step 1</th>
                    <th className="px-3 py-3">Step 2</th>
                    <th className="px-3 py-3">Step 3</th>
                    <th className="px-3 py-3">Step 4</th>
                    <th className="px-3 py-3">Step 5</th>
                    <th className="px-3 py-3">Step 6</th>
                    <th className="px-3 py-3">Step 7</th>
                    <th className="px-3 py-3">Step 8</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {MOCK_SALARY_GRADE_TABLE.filter((row) =>
                    matrixSearch
                      ? `SG ${row.grade}`.toLowerCase().includes(matrixSearch.toLowerCase()) ||
                        row.positions.some((pos) => pos.toLowerCase().includes(matrixSearch.toLowerCase()))
                      : true
                  ).map((row) => (
                    <tr key={row.grade} className="hover:bg-slate-50/80 transition-colors font-sans">
                      <td className="px-3 py-2.5 font-bold text-slate-900 bg-slate-50/50">
                        SG {row.grade}
                      </td>
                      <td className="px-3 py-2.5 text-[11px] text-slate-600 max-w-xs">
                        {row.positions.join(', ')}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-slate-700">₱{row.step1.toLocaleString()}</td>
                      <td className="px-3 py-2.5 font-mono text-slate-700">₱{row.step2.toLocaleString()}</td>
                      <td className="px-3 py-2.5 font-mono text-slate-700">₱{row.step3.toLocaleString()}</td>
                      <td className="px-3 py-2.5 font-mono text-slate-700">₱{row.step4.toLocaleString()}</td>
                      <td className="px-3 py-2.5 font-mono text-slate-700">₱{row.step5.toLocaleString()}</td>
                      <td className="px-3 py-2.5 font-mono text-slate-700">₱{row.step6.toLocaleString()}</td>
                      <td className="px-3 py-2.5 font-mono text-slate-700">₱{row.step7.toLocaleString()}</td>
                      <td className="px-3 py-2.5 font-mono font-semibold text-emerald-800">₱{row.step8.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MAGNA CARTA CALCULATOR */}
      {activeTab === 'magna-carta' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-800">
                Public Health Worker Magna Carta (RA 7305) Interactive Simulator
              </h2>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Monthly Basic Salary (₱)
                </label>
                <input
                  type="number"
                  value={mcMonthlyBasic}
                  onChange={(e) => setMcMonthlyBasic(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-medium focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Hazard Risk Tier Classification
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'High Risk (ICU/ER/TB Ward) 25%', val: 25 },
                    { label: 'Moderate Risk (Lab/Pharma) 15%', val: 15 },
                    { label: 'Low Risk (Admin/Offices) 10%', val: 10 },
                  ].map((tier) => (
                    <button
                      key={tier.val}
                      type="button"
                      onClick={() => setMcRiskTier(tier.val)}
                      className={`p-2.5 rounded-lg border text-left text-xs transition-colors ${
                        mcRiskTier === tier.val
                          ? 'border-emerald-600 bg-emerald-50/80 text-emerald-900 font-semibold'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Continuous Service (Years)
                  </label>
                  <input
                    type="number"
                    value={mcYearsOfService}
                    onChange={(e) => setMcYearsOfService(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">5% longevity pay per 5 yrs service</p>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Night Shift Differential (Hours)
                  </label>
                  <input
                    type="number"
                    value={mcNightDiffHours}
                    onChange={(e) => setMcNightDiffHours(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">10:00 PM to 6:00 AM clinical duty</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-900 text-slate-100 p-5 rounded-xl border border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <span className="text-xs uppercase font-bold tracking-wider text-emerald-400">
                  Total RA 7305 Benefits Package
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
                  Philippine DOH Standard
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                  <span className="text-slate-300">Basic Monthly Pay:</span>
                  <span className="font-mono text-slate-200">₱{mcMonthlyBasic.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                  <span className="text-slate-300">Hazard Allowance ({mcRiskTier}%):</span>
                  <span className="font-mono text-emerald-400 font-semibold">+₱{mcHazardPay.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                  <span className="text-slate-300">Subsistence Allowance (₱50/day):</span>
                  <span className="font-mono text-emerald-400">+₱{mcSubsistence.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                  <span className="text-slate-300">Laundry Allowance:</span>
                  <span className="font-mono text-emerald-400">+₱{mcLaundry.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                  <span className="text-slate-300">Longevity Pay ({Math.floor(mcYearsOfService / 5) * 5}% for {mcYearsOfService} yrs):</span>
                  <span className="font-mono text-emerald-400">+₱{mcLongevityPay.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-300">Night Shift Differential ({mcNightDiffHours} hrs):</span>
                  <span className="font-mono text-emerald-400">+₱{mcNightDiffPay.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 block">Total Projected Monthly Compensation</span>
                <span className="text-2xl font-bold text-white font-mono">
                  ₱{mcTotalPackage.toLocaleString()}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">Benefits Value Ratio</span>
                <span className="text-sm font-semibold text-emerald-400 font-mono">
                  +{(((mcTotalPackage - mcMonthlyBasic) / mcMonthlyBasic) * 100).toFixed(1)}% of Base
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: DBM TRANCHE SIMULATOR */}
      {activeTab === 'simulator' && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              Hospital Personnel Services (PS) Budget Impact Simulator
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Simulate General Appropriations Act (GAA) or DBM salary grade adjustments across hospital staff
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Simulated Across-the-Board Increase (%)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="15"
                  step="0.5"
                  value={simPercentIncrease}
                  onChange={(e) => setSimPercentIncrease(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
                <span className="text-sm font-bold text-emerald-800 font-mono w-12 text-right">
                  +{simPercentIncrease}%
                </span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Target Staff Sector
              </label>
              <select
                value={simTargetGroup}
                onChange={(e) => setSimTargetGroup(e.target.value as any)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
              >
                <option value="All">All Hospital Personnel (Clinical + Admin)</option>
                <option value="Clinical">Clinical Staff Only (Doctors, Nurses, MedTechs)</option>
                <option value="Non-Clinical">Administrative & Support Units Only</option>
              </select>
            </div>

            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
              <span className="block text-[11px] font-semibold text-emerald-800 uppercase tracking-wider">
                Monthly Additional PS Requirement
              </span>
              <span className="text-xl font-bold text-emerald-900 font-mono mt-1 block">
                +₱{Math.round(budgetVariance).toLocaleString()}
              </span>
              <span className="text-[10px] text-emerald-700 mt-1 block">
                Annual Impact: +₱{Math.round(budgetVariance * 12).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* CREATE PROPOSAL MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-bold text-slate-800 text-sm">
                Create Merit / Step Increment Proposal
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg leading-none"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateProposal} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Employee</label>
                <select
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800"
                >
                  {MOCK_EMPLOYEES.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.position} ({emp.department})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Proposed Salary Grade</label>
                  <select
                    value={newPropSG}
                    onChange={(e) => setNewPropSG(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                  >
                    {[11, 15, 17, 21, 24, 26].map((sg) => (
                      <option key={sg} value={sg}>SG {sg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Proposed Step</label>
                  <select
                    value={newPropStep}
                    onChange={(e) => setNewPropStep(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>Step {s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Proposed Monthly Salary (₱)</label>
                  <input
                    type="number"
                    value={newPropSalary}
                    onChange={(e) => setNewPropSalary(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Effective Date</label>
                  <input
                    type="date"
                    value={newPropEffectiveDate}
                    onChange={(e) => setNewPropEffectiveDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Reason for Adjustment</label>
                <select
                  value={newPropReason}
                  onChange={(e) => setNewPropReason(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                >
                  <option value="Length of Service">Length of Service (3-Year Cycle Step Increment)</option>
                  <option value="Meritorious Performance">Meritorious Performance Award (IPCR Outstanding)</option>
                  <option value="Promotion">Promotion to Higher Position</option>
                  <option value="DBM SSL Tranche Update">DBM National SSL Tranche Realignment</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-xs"
                >
                  Submit Proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
