import React, { useState } from 'react';
import {
  PieChart as PieIcon,
  TrendingUp,
  Users,
  Building2,
  Clock,
  Download,
  Printer,
  ShieldCheck,
  Award,
  DollarSign,
  Filter,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import { HOSPITAL_INFO, MOCK_EMPLOYEES, MOCK_PAYROLL_RECORDS } from '../mockData';

export const HrAnalyticsView: React.FC = () => {
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('All');

  // Chart 1: Departmental Headcount & PS Spend
  const deptData = [
    { name: 'Nursing', headcount: 240, psSpend: 9800000, color: '#059669' },
    { name: 'Medical Serv.', headcount: 75, psSpend: 8200000, color: '#0284c7' },
    { name: 'Laboratory', headcount: 42, psSpend: 1950000, color: '#8b5cf6' },
    { name: 'Pharmacy', headcount: 36, psSpend: 1600000, color: '#f59e0b' },
    { name: 'Radiology', headcount: 28, psSpend: 1350000, color: '#ec4899' },
    { name: 'Administration', headcount: 54, psSpend: 2100000, color: '#64748b' },
    { name: 'Finance & HR', headcount: 25, psSpend: 1200000, color: '#14b8a6' },
  ];

  // Chart 2: Staff Category Distribution
  const staffCompositionData = [
    { name: 'Regular / Plantilla', value: 310, color: '#059669' },
    { name: 'Casual (DOH Plantilla)', value: 85, color: '#0284c7' },
    { name: 'Contractual (COS)', value: 65, color: '#f59e0b' },
    { name: 'Job Order (Support)', value: 40, color: '#64748b' },
  ];

  // Chart 3: Magna Carta RA 7305 Benefits Breakdown (Monthly Hospital Total)
  const magnaCartaBreakdown = [
    { name: 'Hazard Pay (25%/15%)', amount: 3450000, color: '#10b981' },
    { name: 'Subsistence & Laundry', amount: 825000, color: '#3b82f6' },
    { name: 'Night Shift Differential', amount: 640000, color: '#8b5cf6' },
    { name: 'Longevity Pay', amount: 510000, color: '#f59e0b' },
    { name: 'Overtime & Holiday', amount: 780000, color: '#ef4444' },
  ];

  // Chart 4: Salary Grade Distribution
  const salaryGradeData = [
    { bracket: 'SG 1–6 (Aides & Clerks)', count: 95, avgPay: 16200 },
    { bracket: 'SG 7–10 (Assistants)', count: 68, avgPay: 23800 },
    { bracket: 'SG 11–15 (Staff Nurses & Techs)', count: 210, avgPay: 33500 },
    { bracket: 'SG 16–21 (Senior/Head Clinical)', count: 82, avgPay: 52000 },
    { bracket: 'SG 22–26 (Specialists & Chiefs)', count: 45, avgPay: 98000 },
  ];

  const totalHeadcount = 500;
  const totalMonthlyPs = 26200000;
  const averageTenureYears = 7.4;
  const retentionRate = 94.2;

  const exportAnalyticsReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            <PieIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                HR & Payroll Analytics Dashboard
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Executive Hospital Personnel Services (PS) Metrics, Headcount, Magna Carta Allocation, & Workforce Insights
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportAnalyticsReport}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-sm transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print Executive Summary</span>
          </button>
        </div>
      </div>

      {/* High-level KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Total Hospital Staff</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{totalHeadcount}</p>
          <span className="text-[11px] text-emerald-600 font-medium mt-1 inline-block">
            68% Clinical • 32% Non-Clinical
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Monthly PS Expenditure</span>
            <DollarSign className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-slate-800 font-mono">
            ₱{(totalMonthlyPs / 1000000).toFixed(1)}M
          </p>
          <span className="text-[11px] text-blue-600 font-medium mt-1 inline-block">
            Includes RA 7305 Magna Carta
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Staff Retention Rate</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-800">{retentionRate}%</p>
          <span className="text-[11px] text-emerald-600 font-medium mt-1 inline-block">
            Above DOH National Benchmark (88%)
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Average Hospital Tenure</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{averageTenureYears} Years</p>
          <span className="text-[11px] text-slate-500 mt-1 inline-block">
            High Plantilla Stability
          </span>
        </div>
      </div>

      {/* Row 1: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Departmental Headcount & Spend Bar Chart */}
        <div className="lg:col-span-8 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Departmental Personnel Services (PS) Spend (₱)
              </h2>
              <p className="text-xs text-slate-400">Monthly gross payroll distribution across hospital units</p>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded">
              DOH Tala Operations
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} margin={{ top: 10, right: 10, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickFormatter={(val) => `₱${(val / 1000000).toFixed(1)}M`}
                />
                <Tooltip
                  formatter={(val: number) => [`₱${val.toLocaleString()}`, 'Monthly PS Budget']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="psSpend" radius={[4, 4, 0, 0]}>
                  {deptData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Employment Classification Pie */}
        <div className="lg:col-span-4 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-800 mb-1">
              Staff Plantilla Composition
            </h2>
            <p className="text-xs text-slate-400 mb-3">Civil Service & Contractual Status</p>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={staffCompositionData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    {staffCompositionData.map((entry, index) => (
                      <Cell key={`pie-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => [`${val} Personnel`, 'Count']}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-1.5 pt-3 border-t border-slate-100 text-xs">
            {staffCompositionData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-600">{item.name}</span>
                </div>
                <span className="font-semibold text-slate-800 font-mono">{item.value} ({((item.value / totalHeadcount) * 100).toFixed(0)}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Magna Carta RA 7305 Benefits vs Salary Grade Bands */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Magna Carta Benefits Share */}
        <div className="lg:col-span-6 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Magna Carta (RA 7305) Monthly Allowances Pool
              </h2>
              <p className="text-xs text-slate-400">Total: ₱6.2M / month in statutory health worker benefits</p>
            </div>
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </div>

          <div className="space-y-3">
            {magnaCartaBreakdown.map((item) => {
              const pct = ((item.amount / 6205000) * 100).toFixed(1);
              return (
                <div key={item.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-700">{item.name}</span>
                    <span className="font-mono font-semibold text-slate-800">₱{item.amount.toLocaleString()} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Salary Grade Bands */}
        <div className="lg:col-span-6 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Workforce by DOH Salary Grade Bracket
              </h2>
              <p className="text-xs text-slate-400">Headcount distribution & average basic pay</p>
            </div>
            <Award className="w-5 h-5 text-blue-600" />
          </div>

          <div className="space-y-2.5">
            {salaryGradeData.map((item) => (
              <div
                key={item.bracket}
                className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-semibold text-slate-800">{item.bracket}</div>
                  <div className="text-[11px] text-slate-500 font-mono">Avg Basic: ₱{item.avgPay.toLocaleString()} / mo</div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-900 font-mono text-sm">{item.count}</span>
                  <span className="text-[10px] text-slate-400 block">staff members</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
