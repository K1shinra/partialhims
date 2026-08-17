import React from 'react';
import { ActiveView, AuthUser } from '../types';
import { HOSPITAL_INFO } from '../mockData';
import { hasAccess } from '../auth';

interface SidebarProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  currentUser: AuthUser | null;
  onLogout: () => void;
  anomaliesCount: number;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
}

interface NavSection {
  title: string;
  items: {
    id: string;
    view: ActiveView;
    label: string;
    icon: string;
    badge?: number;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  currentUser,
  onLogout,
  anomaliesCount,
  sidebarOpen,
  setSidebarOpen,
  sidebarCollapsed,
  setSidebarCollapsed,
}) => {
  const isEmployee = currentUser?.role === 'Hospital Employee';

  const handleNav = (view: ActiveView) => {
    setActiveView(view);
    setSidebarOpen(false);
  };

  // Helper to check active state including nested subviews
  const isItemActive = (view: ActiveView) => {
    if (activeView === view) return true;
    if (view === 'payroll' && ['period-management', 'computation', 'review'].includes(activeView)) return true;
    if (view === 'reports' && activeView === 'reports') return true;
    if (view === 'compensation' && activeView === 'compensation-planning') return true;
    if (view === 'claims' && activeView === 'claims-reimbursement') return true;
    if (view === 'benefits' && activeView === 'hmo-benefits') return true;
    if (view === 'analytics' && activeView === 'hr-analytics') return true;
    if (view === 'settings' && activeView === 'system-settings') return true;
    return false;
  };

  // Define simplified sidebar sections with role-adaptive labels
  const rawSections: NavSection[] = [
    {
      title: 'MAIN NAVIGATION',
      items: [
        {
          id: 'nav-dashboard',
          view: 'dashboard',
          label: 'Dashboard',
          icon: 'bi-speedometer2',
        },
      ],
    },
    {
      title: 'PAYROLL & BENEFITS',
      items: [
        {
          id: 'nav-payroll',
          view: 'payroll',
          label: isEmployee ? 'My Payroll / Payslip' : 'Payroll',
          icon: 'bi-calculator',
        },
        {
          id: 'nav-compensation',
          view: 'compensation',
          label: 'Compensation',
          icon: 'bi-award',
        },
        {
          id: 'nav-claims',
          view: 'claims',
          label: isEmployee ? 'My Claims' : 'Claims',
          icon: 'bi-receipt',
        },
        {
          id: 'nav-benefits',
          view: 'benefits',
          label: isEmployee ? 'My Benefits' : 'Benefits',
          icon: 'bi-heart-pulse',
        },
        {
          id: 'nav-analytics',
          view: 'analytics',
          label: 'Analytics',
          icon: 'bi-pie-chart',
        },
      ],
    },
    {
      title: 'INTELLIGENCE',
      items: [
        {
          id: 'nav-anomalies',
          view: 'anomalies',
          label: 'AI Anomaly Detection',
          icon: 'bi-robot',
          badge: anomaliesCount > 0 ? anomaliesCount : undefined,
        },
      ],
    },
    {
      title: 'REPORTS',
      items: [
        {
          id: 'nav-reports',
          view: 'reports',
          label: 'Reports',
          icon: 'bi-file-earmark-bar-graph',
        },
      ],
    },
    {
      title: 'ACCOUNT',
      items: [
        {
          id: 'nav-profile',
          view: 'profile',
          label: 'Profile',
          icon: 'bi-person-circle',
        },
        {
          id: 'nav-settings',
          view: 'settings',
          label: 'Settings',
          icon: 'bi-gear',
        },
      ],
    },
  ];

  // Filter sections and items strictly based on the active user role's permissions
  const filteredSections = rawSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => hasAccess(currentUser?.role, item.view)),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-dark bg-opacity-50 z-40 d-lg-none"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        id="main-sidebar"
        className={`d-flex flex-column flex-shrink-0 bg-dark text-white shadow-lg transition-all duration-300 z-50 ${
          sidebarOpen ? 'position-fixed top-0 start-0 h-100' : 'd-none d-lg-flex'
        }`}
        style={{
          width: sidebarCollapsed ? '78px' : '260px',
          minHeight: '100vh',
          backgroundColor: '#0f172a',
          borderRight: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {/* Hospital Branding Header */}
        <div className="p-3 border-bottom border-secondary border-opacity-25 d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2 overflow-hidden">
            <div
              className="d-flex align-items-center justify-content-center rounded-3 bg-success text-white shadow-sm flex-shrink-0"
              style={{ width: '38px', height: '38px' }}
            >
              <i className="bi bi-hospital fs-5"></i>
            </div>
            {!sidebarCollapsed && (
              <div className="overflow-hidden lh-sm">
                <div className="fw-bold text-white text-truncate" style={{ fontSize: '0.9rem' }}>
                  {HOSPITAL_INFO.shortName}
                </div>
                <div className="text-secondary text-truncate" style={{ fontSize: '0.7rem' }}>
                  Payroll & Benefits System
                </div>
              </div>
            )}
          </div>

          {/* Desktop Collapse Button */}
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary text-white-50 border-0 p-1 d-none d-lg-flex"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            <i className={`bi ${sidebarCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`}></i>
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary text-white border-0 d-lg-none"
            onClick={() => setSidebarOpen(false)}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        {/* Navigation Body */}
        <div className="flex-grow-1 overflow-y-auto px-2 py-3">
          {filteredSections.map((section, sIndex) => (
            <div key={section.title} className={sIndex > 0 ? 'mt-3 pt-2 border-top border-secondary border-opacity-20' : 'mb-2'}>
              {!sidebarCollapsed ? (
                <div
                  className="px-2 mb-2 text-uppercase text-secondary fw-bold"
                  style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}
                >
                  {section.title}
                </div>
              ) : (
                <div className="text-center my-1 text-secondary" style={{ fontSize: '0.65rem' }}>
                  <i className="bi bi-three-dots"></i>
                </div>
              )}

              <ul className="nav nav-pills flex-column gap-1">
                {section.items.map((item) => {
                  const active = isItemActive(item.view);
                  return (
                    <li className="nav-item" key={item.id}>
                      <button
                        id={item.id}
                        type="button"
                        onClick={() => handleNav(item.view)}
                        className={`nav-link w-100 d-flex align-items-center text-start py-2 px-3 rounded-2 transition-all ${
                          active
                            ? 'bg-success text-white fw-semibold shadow-sm'
                            : 'text-light text-opacity-75 hover-bg-secondary hover-text-white'
                        }`}
                        style={{
                          backgroundColor: active ? '#059669' : 'transparent',
                          fontSize: '0.85rem',
                        }}
                        title={sidebarCollapsed ? item.label : undefined}
                      >
                        <i
                          className={`bi ${item.icon} fs-5 ${
                            sidebarCollapsed ? 'mx-auto' : 'me-3 text-opacity-75'
                          }`}
                        ></i>
                        {!sidebarCollapsed && (
                          <span className="flex-grow-1 text-truncate">{item.label}</span>
                        )}
                        {!sidebarCollapsed && item.badge !== undefined && (
                          <span
                            className="badge bg-danger rounded-pill ms-auto px-2 py-1"
                            style={{ fontSize: '0.7rem' }}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* Logout Navigation Item inside Account Section or Base */}
          <div className="mt-3 pt-2 border-top border-secondary border-opacity-20">
            <ul className="nav nav-pills flex-column">
              <li className="nav-item">
                <button
                  id="nav-logout"
                  type="button"
                  onClick={onLogout}
                  className="nav-link w-100 d-flex align-items-center text-start py-2 px-3 rounded-2 text-danger-emphasis text-opacity-75 hover-bg-danger"
                  style={{
                    backgroundColor: 'transparent',
                    fontSize: '0.85rem',
                    color: '#f87171',
                  }}
                  title={sidebarCollapsed ? 'Logout' : undefined}
                >
                  <i className={`bi bi-box-arrow-right fs-5 ${sidebarCollapsed ? 'mx-auto' : 'me-3'}`}></i>
                  {!sidebarCollapsed && <span className="flex-grow-1">Logout</span>}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* User Card in Sidebar Footer */}
        <div className="p-3 border-top border-secondary border-opacity-25 bg-black bg-opacity-25">
          <div className="d-flex align-items-center gap-2">
            <div
              className="d-flex align-items-center justify-content-center rounded-circle bg-success text-white fw-bold flex-shrink-0"
              style={{ width: '34px', height: '34px', fontSize: '0.8rem' }}
            >
              {currentUser?.employeeName?.charAt(0) || 'U'}
            </div>
            {!sidebarCollapsed && (
              <div className="overflow-hidden lh-sm flex-grow-1">
                <div className="text-white fw-semibold text-truncate" style={{ fontSize: '0.8rem' }}>
                  {currentUser?.employeeName || 'User'}
                </div>
                <div className="text-secondary text-truncate" style={{ fontSize: '0.7rem' }}>
                  {currentUser?.role || 'Staff'}
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
