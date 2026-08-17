import React, { useState, useEffect } from 'react';
import {
  ActiveView,
  AnomalyRecord,
  AnomalyReviewStatus,
  AuthUser,
  Employee,
  NotificationItem,
  PayrollPeriod,
  PayrollRecord,
} from './types';
import {
  HOSPITAL_INFO,
  MOCK_ANOMALIES,
  MOCK_EMPLOYEES,
  MOCK_NOTIFICATIONS,
  MOCK_PAYROLL_PERIODS,
  MOCK_PAYROLL_RECORDS,
} from './mockData';
import { getCurrentUser, hasAccess, logout } from './auth';
import { LoginPage } from './components/LoginPage';
import { AccessDeniedView } from './components/AccessDeniedView';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { DashboardView } from './components/DashboardView';
import { PayrollModuleView } from './components/PayrollModuleView';
import { CompensationModuleView } from './components/CompensationModuleView';
import { ClaimsModuleView } from './components/ClaimsModuleView';
import { BenefitsModuleView } from './components/BenefitsModuleView';
import { AnalyticsModuleView } from './components/AnalyticsModuleView';
import { AiAnomalyModuleView } from './components/AiAnomalyModuleView';
import { ProfileView } from './components/ProfileView';
import { PayrollDashboard } from './components/PayrollDashboard';
import { PayrollComputationView } from './components/PayrollComputationView';
import { PayrollReviewView } from './components/PayrollReviewView';
import { PayrollAnomaliesView } from './components/PayrollAnomaliesView';
import { PayrollReportsView } from './components/PayrollReportsView';
import { PeriodManagementView } from './components/PeriodManagementView';
import { CompensationPlanningView } from './components/CompensationPlanningView';
import { ClaimsReimbursementView } from './components/ClaimsReimbursementView';
import { HmoBenefitsView } from './components/HmoBenefitsView';
import { HrAnalyticsView } from './components/HrAnalyticsView';
import { SystemSettingsView } from './components/SystemSettingsView';
import { EmployeePortalView } from './components/EmployeePortalView';
import { FinanceDashboardView } from './components/FinanceDashboardView';
import { SystemAdminDashboardView } from './components/SystemAdminDashboardView';
import { PayslipModal } from './components/PayslipModal';
import {
  ApprovePayrollModal,
  CreatePeriodModal,
  AnomalyDetailsModal,
  LogoutModal,
  PlaceholderModal,
  ProcessPayrollModal,
  ReturnCorrectionModal,
} from './components/ConfirmationModals';
import { ToastContainer, ToastMessage } from './components/Toast';

export default function App() {
  // Authentication & Session State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => getCurrentUser());

  // Navigation State
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('djnrmhs_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  // Persist collapsed state
  useEffect(() => {
    try {
      localStorage.setItem('djnrmhs_sidebar_collapsed', String(sidebarCollapsed));
    } catch {
      // ignore
    }
  }, [sidebarCollapsed]);

  // Keyboard shortcut: Ctrl+B or Cmd+B to toggle sidebar collapse
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'b' || e.key === '/')) {
        e.preventDefault();
        setSidebarCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Core Data State
  const [employees, setEmployees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [periods, setPeriods] = useState<PayrollPeriod[]>(MOCK_PAYROLL_PERIODS);
  const [currentPeriodId, setCurrentPeriodId] = useState<string>('PP-2026-08A');
  const [records, setRecords] = useState<PayrollRecord[]>(MOCK_PAYROLL_RECORDS);
  const [anomalies, setAnomalies] = useState<AnomalyRecord[]>(MOCK_ANOMALIES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);
  const [searchTerm, setSearchTerm] = useState('');

  // Update employee compensation handler
  const handleUpdateEmployee = (updatedEmployee: Employee) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === updatedEmployee.id ? updatedEmployee : emp))
    );
    // Also update any active period payroll records basic salary for this employee
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.employeeId === updatedEmployee.id) {
          const newBasicSalary = updatedEmployee.monthlySalary / 2;
          const grossPay = newBasicSalary + rec.allowancesTotal + rec.hazardPay + rec.subsistenceAllowance + rec.laundryAllowance + rec.longevityPay + rec.overtimePay + rec.nightDiffPay + rec.holidayPay;
          const netPay = grossPay - rec.deductionsTotal;
          return {
            ...rec,
            position: updatedEmployee.position,
            basicSalary: newBasicSalary,
            grossPay,
            netPay,
          };
        }
        return rec;
      })
    );
  };

  // Selected sub-elements for modals & views
  const [selectedEmpIdForComp, setSelectedEmpIdForComp] = useState<string>('EMP-0101');
  const [payslipRecord, setPayslipRecord] = useState<PayrollRecord | null>(null);
  const [activeAnomalyModal, setActiveAnomalyModal] = useState<AnomalyRecord | null>(null);

  // Modal Visibility States
  const [showProcessModal, setShowProcessModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [showCreatePeriodModal, setShowCreatePeriodModal] = useState(false);
  const [placeholderModule, setPlaceholderModule] = useState<string | null>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Toast feedback state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (
    type: 'success' | 'warning' | 'error' | 'info',
    title: string,
    message: string
  ) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Login handler
  const handleLoginSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    setActiveView('dashboard');
    addToast('success', 'Access Authorized', `Welcome back, ${user.employeeName} (${user.role}).`);
  };

  // Logout handler
  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    setShowLogoutModal(false);
    setActiveView('dashboard');
    addToast('info', 'Logged Out', 'You have been logged out of your session.');
  };

  // Switch role handler (Demo helper)
  const handleSwitchUser = (user: AuthUser) => {
    setCurrentUser(user);
    if (!hasAccess(user.role, activeView)) {
      setActiveView('dashboard');
    }
    addToast('info', 'Role Switched', `Now acting as: ${user.employeeName} (${user.role})`);
  };

  // If not authenticated, render Login Page
  if (!currentUser) {
    return (
      <>
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      </>
    );
  }

  // Current active period object
  const currentPeriod =
    periods.find((p) => p.id === currentPeriodId) || periods[0];

  // Filter records for active period
  const activePeriodRecords = records.filter(
    (r) => r.periodId === currentPeriodId
  );

  const activeAnomaliesCount = anomalies.filter(
    (a) => a.periodId === currentPeriodId && a.reviewStatus !== 'Resolved'
  ).length;

  // Handler: Select Employee for Detailed Computation
  const handleSelectEmployeeForComputation = (empId: string) => {
    setSelectedEmpIdForComp(empId);
    setActiveView('computation');
  };

  // Handler: Save or Submit computation record
  const handleSaveComputationRecord = (
    updatedRecord: PayrollRecord,
    submitForReview: boolean
  ) => {
    setRecords((prev) => {
      const idx = prev.findIndex((r) => r.id === updatedRecord.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updatedRecord;
        return next;
      }
      return [...prev, updatedRecord];
    });

    if (submitForReview) {
      addToast(
        'success',
        'Submitted for Review',
        `Payroll record for ${updatedRecord.employeeName} (${updatedRecord.employeeId}) has been calculated and submitted for review.`
      );
      setActiveView('dashboard');
    } else {
      addToast(
        'info',
        'Draft Saved',
        `Draft computation for ${updatedRecord.employeeName} saved successfully.`
      );
    }
  };

  // Handler: Batch Process Payroll
  const handleConfirmProcessPayroll = () => {
    setPeriods((prev) =>
      prev.map((p) =>
        p.id === currentPeriodId ? { ...p, status: 'For Review' } : p
      )
    );
    setRecords((prev) =>
      prev.map((r) =>
        r.periodId === currentPeriodId && r.status === 'Draft'
          ? { ...r, status: 'For Review' }
          : r
      )
    );
    addToast(
      'success',
      'Payroll Processed',
      `Batch calculation for ${currentPeriod.name} is complete and submitted for review.`
    );
  };

  // Handler: Approve Payroll
  const handleConfirmApprovePayroll = () => {
    setPeriods((prev) =>
      prev.map((p) =>
        p.id === currentPeriodId ? { ...p, status: 'Approved' } : p
      )
    );
    setRecords((prev) =>
      prev.map((r) =>
        r.periodId === currentPeriodId
          ? { ...r, status: 'Approved' }
          : r
      )
    );
    addToast(
      'success',
      'Payroll Approved',
      `Payroll period ${currentPeriod.name} has been officially approved. Transmittal advice ready for Land Bank disbursement.`
    );
  };

  // Handler: Return for Correction
  const handleConfirmReturnCorrection = (reason: string) => {
    setPeriods((prev) =>
      prev.map((p) =>
        p.id === currentPeriodId ? { ...p, status: 'Draft' } : p
      )
    );
    setRecords((prev) =>
      prev.map((r) =>
        r.periodId === currentPeriodId
          ? { ...r, status: 'Draft', notes: `Returned: ${reason}` }
          : r
      )
    );
    addToast(
      'warning',
      'Returned for Correction',
      `Payroll batch returned to Draft status. Audit reason: ${reason}`
    );
  };

  // Handler: Create New Period
  const handleCreateNewPeriod = (newPeriod: PayrollPeriod) => {
    setPeriods((prev) => [newPeriod, ...prev]);
    setCurrentPeriodId(newPeriod.id);
    addToast(
      'success',
      'Period Created',
      `New payroll period ${newPeriod.name} has been configured.`
    );
  };

  // Handler: Update Anomaly Status
  const handleUpdateAnomalyStatus = (
    anomalyId: string,
    newStatus: AnomalyReviewStatus,
    resolutionNotes?: string
  ) => {
    setAnomalies((prev) =>
      prev.map((a) =>
        a.id === anomalyId
          ? {
              ...a,
              reviewStatus: newStatus,
              resolutionNotes: resolutionNotes || a.resolutionNotes,
              reviewedBy: currentUser?.employeeName || 'Adelina Ramos, CPA',
              reviewedAt: new Date().toLocaleString(),
            }
          : a
      )
    );

    // If resolved, update record anomaly flag
    if (newStatus === 'Resolved') {
      const target = anomalies.find((a) => a.id === anomalyId);
      if (target) {
        setRecords((prev) =>
          prev.map((r) =>
            r.id === target.payrollRecordId
              ? { ...r, hasAnomaly: false, status: 'For Review' }
              : r
          )
        );
      }
    }

    addToast(
      'success',
      'Anomaly Status Updated',
      `Anomaly ${anomalyId} marked as ${newStatus}.`
    );
  };

  // Notification read toggle
  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast('info', 'Notifications', 'All notifications marked as read.');
  };

  // Save draft batch
  const handleSaveDraftBatch = () => {
    addToast(
      'info',
      'Batch Draft Saved',
      `All active calculations for ${currentPeriod.name} saved to system memory.`
    );
  };

  // Permission check for current active view
  const userHasAccessToActiveView = hasAccess(currentUser.role, activeView);

  return (
    <div className="min-h-screen bg-slate-100/70 flex flex-col font-sans text-slate-800 antialiased selection:bg-emerald-500 selection:text-white">
      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Sidebar Navigation */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        currentUser={currentUser}
        onLogout={() => setShowLogoutModal(true)}
        onPlaceholderClick={(mod) => setPlaceholderModule(mod)}
        anomaliesCount={activeAnomaliesCount}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
      />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-72'
        }`}
      >
        {/* Top Navigation Bar */}
        <TopNavbar
          activeView={activeView}
          setActiveView={setActiveView}
          currentUser={currentUser}
          onSwitchUser={handleSwitchUser}
          currentPeriod={currentPeriod}
          periods={periods}
          onSelectPeriod={(pId) => setCurrentPeriodId(pId)}
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onOpenLogoutModal={() => setShowLogoutModal(true)}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
        />

        {/* Content Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {!userHasAccessToActiveView ? (
            <AccessDeniedView
              currentUser={currentUser}
              attemptedView={activeView}
              onReturnToDashboard={() => setActiveView('dashboard')}
            />
          ) : (
            <>
              {/* 1. Dashboard View */}
              {activeView === 'dashboard' && (
                <DashboardView
                  currentUser={currentUser}
                  currentPeriod={currentPeriod}
                  records={activePeriodRecords}
                  anomalies={anomalies}
                  onNavigate={(view) => setActiveView(view)}
                  onViewPayslip={(rec) => setPayslipRecord(rec)}
                />
              )}

              {/* 2. Payroll Module (Employee Payroll, Period, Computation, Processing, Review, History, Payslips) */}
              {(activeView === 'payroll' || activeView === 'period-management' || activeView === 'computation' || activeView === 'review') && (
                <PayrollModuleView
                  currentUser={currentUser}
                  currentPeriod={currentPeriod}
                  periods={periods}
                  records={activePeriodRecords}
                  onSelectPeriod={(pId) => setCurrentPeriodId(pId)}
                  onOpenCreatePeriod={() => setShowCreatePeriodModal(true)}
                  onOpenProcessPayroll={() => setShowProcessModal(true)}
                  onViewPayslip={(rec) => setPayslipRecord(rec)}
                  onSaveDraftBatch={handleSaveDraftBatch}
                  onApproveBatch={() => setShowApproveModal(true)}
                  onReturnBatch={() => setShowReturnModal(true)}
                  onAddToast={addToast}
                />
              )}

              {/* 3. Reports Module */}
              {activeView === 'reports' && (
                <PayrollReportsView
                  periods={periods}
                  currentPeriod={currentPeriod}
                  records={activePeriodRecords}
                />
              )}

              {/* 3. Compensation Module (Salary Grade, Position Salary, Allowances, Incentives) */}
              {(activeView === 'compensation' || activeView === 'compensation-planning') && (
                <CompensationModuleView
                  currentUser={currentUser}
                  onAddToast={addToast}
                  employees={employees}
                  onUpdateEmployee={handleUpdateEmployee}
                />
              )}

              {/* 4. Claims Module (Claims List, Submit Claim, Claim Review, Claim History) */}
              {(activeView === 'claims' || activeView === 'claims-reimbursement') && (
                <ClaimsModuleView
                  currentUser={currentUser}
                  onAddToast={addToast}
                />
              )}

              {/* 5. Benefits Module (HMO, Dependents, Benefit Coverage, Benefit Utilization) */}
              {(activeView === 'benefits' || activeView === 'hmo-benefits') && (
                <BenefitsModuleView
                  currentUser={currentUser}
                  onAddToast={addToast}
                />
              )}

              {/* 6. Analytics Module (Payroll, Compensation, Claims, Benefits Analytics) */}
              {(activeView === 'analytics' || activeView === 'hr-analytics') && (
                <AnalyticsModuleView
                  currentUser={currentUser}
                  currentPeriod={currentPeriod}
                  records={activePeriodRecords}
                />
              )}

              {/* 7. AI Anomaly Module (Run AI Check, Detected Anomalies, Review Finding, Resolve) */}
              {activeView === 'anomalies' && (
                <AiAnomalyModuleView
                  currentUser={currentUser}
                  currentPeriod={currentPeriod}
                  anomalies={anomalies}
                  records={activePeriodRecords}
                  onResolveAnomaly={handleUpdateAnomalyStatus}
                  onAddToast={addToast}
                />
              )}

              {/* 8. Profile View */}
              {activeView === 'profile' && (
                <ProfileView
                  currentUser={currentUser}
                  onAddToast={addToast}
                />
              )}

              {/* 9. Settings View */}
              {(activeView === 'settings' || activeView === 'system-settings') && (
                <SystemSettingsView onAddToast={addToast} />
              )}
            </>
          )}
        </main>

        {/* Global Hospital Footer */}
        <footer className="bg-white border-t border-slate-200 py-4 px-6 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 mt-auto print:hidden">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">
              {HOSPITAL_INFO.shortName}
            </span>
            <span>•</span>
            <span>{HOSPITAL_INFO.systemName}</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>Integrated Hospital Payroll & Benefits System</span>
            <span>•</span>
            <span>Republic of the Philippines — DOH</span>
          </div>
        </footer>
      </div>

      {/* Payslip Modal */}
      <PayslipModal
        record={payslipRecord}
        currentPeriod={currentPeriod}
        onClose={() => setPayslipRecord(null)}
      />

      {/* Confirmation & Details Modals */}
      <ProcessPayrollModal
        isOpen={showProcessModal}
        onClose={() => setShowProcessModal(false)}
        period={currentPeriod}
        onConfirm={handleConfirmProcessPayroll}
      />

      <ApprovePayrollModal
        isOpen={showApproveModal}
        onClose={() => setShowApproveModal(false)}
        period={currentPeriod}
        onConfirm={handleConfirmApprovePayroll}
      />

      <ReturnCorrectionModal
        isOpen={showReturnModal}
        onClose={() => setShowReturnModal(false)}
        onConfirm={handleConfirmReturnCorrection}
      />

      <CreatePeriodModal
        isOpen={showCreatePeriodModal}
        onClose={() => setShowCreatePeriodModal(false)}
        onCreatePeriod={handleCreateNewPeriod}
      />

      <AnomalyDetailsModal
        anomaly={activeAnomalyModal}
        onClose={() => setActiveAnomalyModal(null)}
        onUpdateStatus={handleUpdateAnomalyStatus}
        onNavigateToComputation={(empId) => {
          handleSelectEmployeeForComputation(empId);
        }}
      />

      <PlaceholderModal
        moduleName={placeholderModule}
        onClose={() => setPlaceholderModule(null)}
      />

      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
}

