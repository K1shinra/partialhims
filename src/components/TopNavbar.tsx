import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  CheckCircle2,
  AlertCircle,
  Info,
  Calendar,
  ChevronDown,
  User,
  LogOut,
  ShieldCheck,
  Building2,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
  KeyRound,
  ShieldAlert,
} from 'lucide-react';
import { ActiveView, AuthUser, NotificationItem, PayrollPeriod } from '../types';
import { HOSPITAL_INFO } from '../mockData';
import { DEMO_ACCOUNTS } from '../auth';

interface TopNavbarProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  currentUser: AuthUser | null;
  onSwitchUser?: (user: AuthUser) => void;
  currentPeriod: PayrollPeriod;
  periods: PayrollPeriod[];
  onSelectPeriod: (periodId: string) => void;
  notifications: NotificationItem[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  onOpenLogoutModal: () => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  sidebarCollapsed?: boolean;
  setSidebarCollapsed?: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  activeView,
  setActiveView,
  currentUser,
  onSwitchUser,
  currentPeriod,
  periods,
  onSelectPeriod,
  notifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  searchTerm,
  setSearchTerm,
  onOpenLogoutModal,
  sidebarOpen,
  setSidebarOpen,
  sidebarCollapsed = false,
  setSidebarCollapsed,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showPeriodDropdown, setShowPeriodDropdown] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const periodRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getUserInitials = (name?: string) => {
    if (!name) return 'DJ';
    const parts = name.replace(/^(Dr\.|Atty\.|Engr\.)\s+/i, '').split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
      if (periodRef.current && !periodRef.current.contains(event.target as Node)) {
        setShowPeriodDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getViewTitle = () => {
    switch (activeView) {
      case 'dashboard':
        if (currentUser?.role === 'Hospital Employee') return 'Employee Self-Service Portal';
        if (currentUser?.role === 'Finance Officer') return 'Finance & Disbursement Dashboard';
        if (currentUser?.role === 'HR Staff') return 'Payroll Operations Dashboard';
        return 'Hospital Payroll & Benefits Dashboard';
      case 'payroll':
      case 'period-management':
      case 'computation':
      case 'review':
      case 'reports':
        return 'Payroll Management';
      case 'compensation':
      case 'compensation-planning':
        return 'Compensation & Salary Matrix';
      case 'claims':
      case 'claims-reimbursement':
        return currentUser?.role === 'Hospital Employee' ? 'My Expense Claims' : 'Claims & Expense Reimbursement';
      case 'benefits':
      case 'hmo-benefits':
        return currentUser?.role === 'Hospital Employee' ? 'My HMO & Benefits' : 'HMO & Hospital Benefits';
      case 'analytics':
      case 'hr-analytics':
        return 'HR & Payroll Analytics';
      case 'anomalies':
        return 'AI Payroll Anomaly Detection';
      case 'profile':
        return 'User Profile & Credentials';
      case 'settings':
      case 'system-settings':
        return 'Hospital System Settings';
      default:
        return 'Payroll & Benefits Management System';
    }
  };

  const getBreadcrumbModule = () => {
    switch (activeView) {
      case 'payroll':
      case 'period-management':
      case 'computation':
      case 'review':
      case 'reports':
        return 'Payroll';
      case 'compensation':
      case 'compensation-planning':
        return 'Compensation';
      case 'claims':
      case 'claims-reimbursement':
        return 'Claims';
      case 'benefits':
      case 'hmo-benefits':
        return 'Benefits';
      case 'analytics':
      case 'hr-analytics':
        return 'Analytics';
      case 'anomalies':
        return 'AI Anomaly Detection';
      case 'profile':
        return 'Account / Profile';
      case 'settings':
      case 'system-settings':
        return 'Account / Settings';
      default:
        return 'Dashboard';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs">
      <div className="px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Left Section: Sidebar Toggle & Breadcrumb */}
        <div className="flex items-center gap-3">
          {/* Main Sidebar Collapse / Expand Toggle Button (Matches User Design) */}
          <button
            id="btn-sidebar-collapse-toggle"
            type="button"
            onClick={() => {
              if (window.innerWidth >= 1024) {
                if (setSidebarCollapsed) setSidebarCollapsed(!sidebarCollapsed);
              } else {
                setSidebarOpen(!sidebarOpen);
              }
            }}
            className="flex items-center justify-center w-10 h-10 rounded-xl border border-slate-300 hover:border-emerald-600 hover:bg-emerald-50/60 text-slate-700 hover:text-emerald-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 shadow-xs group cursor-pointer flex-shrink-0"
            title={
              sidebarCollapsed
                ? 'Palakihin ang Sidebar (Expand Sidebar)'
                : 'Paliitin ang Sidebar (Collapse Sidebar)'
            }
            aria-label={
              sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'
            }
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-5 h-5 text-emerald-600 transition-transform duration-200 group-hover:scale-110" />
            ) : (
              <PanelLeftClose className="w-5 h-5 text-slate-600 group-hover:text-emerald-600 transition-transform duration-200 group-hover:scale-110" />
            )}
          </button>

          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <span className="hidden sm:inline">DJNRMHS Tala</span>
              <span className="hidden sm:inline">/</span>
              <span className="text-emerald-700 font-semibold">{getBreadcrumbModule()}</span>
            </div>
            <h1 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight leading-tight">
              {getViewTitle()}
            </h1>
          </div>
        </div>

        {/* Center: Global Search */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="top-global-search"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search employee, ID, position, or status..."
              className="w-full pl-9 pr-4 py-1.5 bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-sm border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 px-1"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Right Section: Active Period Selector, Notifications, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active Period Dropdown */}
          <div className="relative" ref={periodRef}>
            <button
              id="btn-period-dropdown"
              type="button"
              onClick={() => setShowPeriodDropdown(!showPeriodDropdown)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold hover:bg-emerald-100/70 transition-colors"
            >
              <Calendar className="w-3.5 h-3.5 text-emerald-700" />
              <span className="hidden sm:inline truncate max-w-[130px]">
                {currentPeriod.name}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-emerald-700" />
            </button>

            {showPeriodDropdown && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1.5 border-b border-slate-100">
                  <p className="text-[11px] font-bold uppercase text-slate-400">
                    Select Active Payroll Cut-off
                  </p>
                </div>
                <div className="max-h-60 overflow-y-auto py-1">
                  {periods.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        onSelectPeriod(p.id);
                        setShowPeriodDropdown(false);
                      }}
                      className={`w-full px-3 py-2 text-left flex items-center justify-between text-xs hover:bg-slate-50 transition-colors ${
                        p.id === currentPeriod.id
                          ? 'bg-emerald-50/70 text-emerald-900 font-semibold'
                          : 'text-slate-700'
                      }`}
                    >
                      <div>
                        <div className="font-medium text-slate-800">{p.name}</div>
                        <div className="text-[10px] text-slate-500">
                          Pay Date: {p.payDate} • {p.status}
                        </div>
                      </div>
                      {p.id === currentPeriod.id && (
                        <Check className="w-4 h-4 text-emerald-600" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="px-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setActiveView('period-management');
                      setShowPeriodDropdown(false);
                    }}
                    className="w-full text-center py-1.5 text-xs text-emerald-700 font-semibold hover:bg-emerald-50 rounded-lg"
                  >
                    + Manage All Periods
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Notifications Center */}
          <div className="relative" ref={notifRef}>
            <button
              id="btn-notifications-toggle"
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800 text-sm">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={onMarkAllNotificationsRead}
                      className="text-xs text-emerald-700 hover:underline font-medium"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => onMarkNotificationRead(item.id)}
                      className={`p-3.5 hover:bg-slate-50 cursor-pointer transition-colors flex gap-3 ${
                        !item.read ? 'bg-emerald-50/30' : ''
                      }`}
                    >
                      <div className="mt-0.5 flex-shrink-0">
                        {item.type === 'alert' && (
                          <AlertCircle className="w-4 h-4 text-rose-500" />
                        )}
                        {item.type === 'success' && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        )}
                        {item.type === 'info' && (
                          <Info className="w-4 h-4 text-blue-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p
                            className={`text-xs ${
                              !item.read
                                ? 'font-bold text-slate-900'
                                : 'font-medium text-slate-700'
                            }`}
                          >
                            {item.title}
                          </p>
                          <span className="text-[10px] text-slate-400 whitespace-nowrap">
                            {item.time}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-2 bg-slate-50 border-t border-slate-200 text-center">
                  <button
                    onClick={() => {
                      setActiveView('anomalies');
                      setShowNotifications(false);
                    }}
                    className="text-xs text-emerald-700 font-semibold hover:underline"
                  >
                    View Anomaly Alerts →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Profile */}
          <div className="relative" ref={profileRef}>
            <button
              id="btn-user-profile-menu"
              type="button"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2.5 pl-2 pr-1.5 py-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center text-xs font-bold ring-2 ring-emerald-600/30">
                {getUserInitials(currentUser?.employeeName)}
              </div>
              <div className="hidden lg:block text-left">
                <div className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[160px]">
                  {currentUser?.employeeName || 'Hospital User'}
                </div>
                <div className="text-[10px] text-emerald-700 font-semibold truncate max-w-[160px]">
                  {currentUser?.role || 'Authorized Role'}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100 divide-y divide-slate-100">
                {/* User Info Header */}
                <div className="px-4 py-2.5">
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <div className="w-9 h-9 rounded-full bg-emerald-700 text-white flex items-center justify-center text-xs font-bold ring-2 ring-emerald-600/20 flex-shrink-0">
                      {getUserInitials(currentUser?.employeeName)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-800 truncate">
                        {currentUser?.employeeName || 'Hospital User'}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {currentUser?.employeeId} • {currentUser?.username}
                      </p>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-tight">
                    {currentUser?.title || 'Hospital Staff'}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">
                    {currentUser?.department}
                  </p>

                  <div className="mt-2 flex items-center gap-1 text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md font-semibold">
                    <ShieldCheck className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">Active Role: {currentUser?.role}</span>
                  </div>
                </div>

                {/* Quick Role Switcher for Front-End Demo */}
                <div className="p-2">
                  <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <KeyRound className="w-3 h-3 text-emerald-600" />
                    <span>Quick Switch Demo Role</span>
                  </div>
                  <div className="space-y-0.5 mt-1">
                    {DEMO_ACCOUNTS.map((acc) => {
                      const isCurrent = currentUser?.username === acc.username;
                      return (
                        <button
                          key={acc.username}
                          type="button"
                          onClick={() => {
                            if (onSwitchUser) {
                              const newUser: AuthUser = {
                                username: acc.username,
                                role: acc.role,
                                employeeName: acc.employeeName,
                                employeeId: acc.employeeId,
                                title: acc.title,
                                department: acc.department,
                                email: `${acc.username}@djnrmhs.gov.ph`,
                                lastLogin: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                              };
                              onSwitchUser(newUser);
                              setShowProfileMenu(false);
                            }
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center justify-between transition-colors ${
                            isCurrent
                              ? 'bg-emerald-50 text-emerald-800 font-semibold'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div className="truncate">
                            <span className="block text-[11px] leading-tight">{acc.role}</span>
                            <span className="block text-[9px] text-slate-400 truncate">
                              {acc.employeeName}
                            </span>
                          </div>
                          {isCurrent && (
                            <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Logout Button */}
                <div className="p-1.5">
                  <button
                    id="btn-profile-logout"
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      onOpenLogoutModal();
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-2 font-semibold transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log out from Payroll System</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
