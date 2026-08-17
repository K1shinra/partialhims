import { ActiveView, AuthUser, DemoAccount, UserRole } from './types';

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    username: 'hradmin',
    password: 'Admin123!',
    role: 'HR Administrator',
    employeeName: 'Maria Elena Santos, MPA',
    employeeId: 'ADM-0042',
    title: 'Supervising Administrative Officer (HRMO V)',
    department: 'Human Resource Management Section',
    description: 'Full administrative access across all HR, Payroll, Compensation, Intelligence, Reports & Institutional Settings.',
    accessibleViews: [
      'dashboard',
      'payroll',
      'compensation',
      'claims',
      'benefits',
      'analytics',
      'anomalies',
      'reports',
      'profile',
      'settings',
      'period-management',
      'computation',
      'review',
      'compensation-planning',
      'claims-reimbursement',
      'hmo-benefits',
      'hr-analytics',
      'system-settings',
    ],
  },
  {
    username: 'hrstaff',
    password: 'Staff123!',
    role: 'HR Staff',
    employeeName: 'Juan Miguel Dela Cruz',
    employeeId: 'HR-0128',
    title: 'Administrative Officer II (Payroll Specialist)',
    department: 'Human Resource Management Section',
    description: 'Operational payroll computation, compensation, claims, benefits, anomaly detection, and reports generation.',
    accessibleViews: [
      'dashboard',
      'payroll',
      'compensation',
      'claims',
      'benefits',
      'anomalies',
      'reports',
      'profile',
      'period-management',
      'computation',
      'review',
      'compensation-planning',
      'claims-reimbursement',
      'hmo-benefits',
    ],
  },
  {
    username: 'finance',
    password: 'Finance123!',
    role: 'Finance Officer',
    employeeName: 'Ana Patricia Reyes, CPA',
    employeeId: 'FIN-0089',
    title: 'Disbursing Officer III / Chief Accountant',
    department: 'Finance & Accounting Division',
    description: 'Financial reviews, approved payroll summaries, LBP disbursements, finance reports, and analytics.',
    accessibleViews: [
      'dashboard',
      'payroll',
      'compensation',
      'claims',
      'claims-reimbursement',
      'analytics',
      'reports',
      'profile',
      'review',
      'hr-analytics',
    ],
  },
  {
    username: 'employee',
    password: 'Employee123!',
    role: 'Hospital Employee',
    employeeName: 'Dr. Roberto M. Gomez, MD',
    employeeId: 'MED-0315',
    title: 'Medical Specialist III (Department of Surgery)',
    department: 'Medical Services',
    description: 'Self-service portal for personal electronic payslips, reimbursement claims, and HMO benefits.',
    accessibleViews: [
      'dashboard',
      'payroll',
      'claims',
      'benefits',
      'profile',
      'claims-reimbursement',
      'hmo-benefits',
    ],
  },
];

const SESSION_KEY = 'djnrmhs_current_user';
const REMEMBERED_USER_KEY = 'djnrmhs_remembered_username';

/**
 * Check if the user is authenticated in sessionStorage
 */
export function isAuthenticated(): boolean {
  try {
    const data = sessionStorage.getItem(SESSION_KEY);
    return !!data;
  } catch {
    return false;
  }
}

/**
 * Get current logged in user
 */
export function getCurrentUser(): AuthUser | null {
  try {
    const data = sessionStorage.getItem(SESSION_KEY);
    if (!data) return null;
    return JSON.parse(data) as AuthUser;
  } catch {
    return null;
  }
}

/**
 * Get current user role
 */
export function getUserRole(): UserRole | null {
  const user = getCurrentUser();
  return user ? user.role : null;
}

/**
 * Login function validating credentials against mock accounts
 */
export function login(
  usernameInput: string,
  passwordInput: string,
  rememberMe: boolean = false
): { success: boolean; message: string; user?: AuthUser } {
  const trimmedUser = usernameInput.trim();
  const trimmedPass = passwordInput.trim();

  if (!trimmedUser || !trimmedPass) {
    return {
      success: false,
      message: 'Please enter your username and password.',
    };
  }

  // Find matching demo account
  const account = DEMO_ACCOUNTS.find(
    (acc) =>
      acc.username.toLowerCase() === trimmedUser.toLowerCase() &&
      acc.password === trimmedPass
  );

  if (!account) {
    return {
      success: false,
      message: 'Invalid username or password.',
    };
  }

  const authUser: AuthUser = {
    username: account.username,
    role: account.role,
    employeeName: account.employeeName,
    employeeId: account.employeeId,
    title: account.title,
    department: account.department,
    email: `${account.username}@djnrmhs.gov.ph`,
    avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80`,
    lastLogin: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }),
  };

  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(authUser));

    if (rememberMe) {
      localStorage.setItem(REMEMBERED_USER_KEY, account.username);
    } else {
      localStorage.removeItem(REMEMBERED_USER_KEY);
    }
  } catch (err) {
    console.error('Session storage error:', err);
  }

  return {
    success: true,
    message: 'Login successful. Welcome!',
    user: authUser,
  };
}

/**
 * Logout function clearing session
 */
export function logout(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch (err) {
    console.error('Logout error:', err);
  }
}

/**
 * Check if a role has access to a specific view
 */
export function hasAccess(role: UserRole | undefined | null, view: ActiveView): boolean {
  if (!role) return false;
  const account = DEMO_ACCOUNTS.find((acc) => acc.role === role);
  if (!account) return false;
  return account.accessibleViews.includes(view);
}

/**
 * Get the remembered username from localStorage
 */
export function getRememberedUsername(): string {
  try {
    return localStorage.getItem(REMEMBERED_USER_KEY) || '';
  } catch {
    return '';
  }
}
