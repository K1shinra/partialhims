import React, { useState, useEffect } from 'react';
import {
  Hospital,
  Eye,
  EyeOff,
  Lock,
  User,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Info,
  X,
  ArrowRight,
  ShieldAlert,
  HelpCircle,
} from 'lucide-react';
import { AuthUser, DemoAccount } from '../types';
import { DEMO_ACCOUNTS, login, getRememberedUsername } from '../auth';
import { HOSPITAL_INFO } from '../mockData';

interface LoginPageProps {
  onLoginSuccess: (user: AuthUser) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [selectedDemoIndex, setSelectedDemoIndex] = useState<number | null>(null);

  // Initialize remembered username if available
  useEffect(() => {
    const remembered = getRememberedUsername();
    if (remembered) {
      setUsername(remembered);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!username.trim() || !password.trim()) {
      setErrorMessage('Please enter your username and password.');
      return;
    }

    setIsLoading(true);

    // Simulate authenticating for UX responsiveness
    setTimeout(() => {
      const result = login(username, password, rememberMe);
      setIsLoading(false);

      if (result.success && result.user) {
        setSuccessMessage(result.message);
        setTimeout(() => {
          onLoginSuccess(result.user!);
        }, 600);
      } else {
        setErrorMessage(result.message);
      }
    }, 450);
  };

  const handleQuickFill = (acc: DemoAccount, index: number) => {
    setUsername(acc.username);
    setPassword(acc.password);
    setSelectedDemoIndex(index);
    setErrorMessage('');
    setSuccessMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans">
      {/* Background Decorative Gradient Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-emerald-500/10 blur-[120px] pointer-events-none" />

      {/* Top Hospital Header Bar */}
      <header className="relative z-10 w-full border-b border-slate-800/80 bg-slate-900/90 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-900/30">
            <Hospital className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xs sm:text-sm font-bold text-white tracking-tight leading-tight">
              {HOSPITAL_INFO.name}
            </h1>
            <p className="text-[10px] text-emerald-400 font-medium tracking-wide">
              {HOSPITAL_INFO.dohAccreditation} • DOH Hospital Information Portal
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 bg-slate-800/60 px-3 py-1.5 rounded-full border border-slate-700/60">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Department of Health • Secure Access</span>
        </div>
      </header>

      {/* Main Centered Login Section */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md sm:max-w-xl">
          {/* Centered Login Card */}
          <div className="bg-slate-800/90 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden">
            {/* Hospital Logo & Header */}
            <div className="p-6 sm:p-8 text-center border-b border-slate-700/60 bg-gradient-to-b from-slate-800 to-slate-850">
              {/* Hospital Logo Placeholder */}
              <div className="inline-flex flex-col items-center mb-3">
                <div
                  id="hospital-logo-container"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-emerald-600/20 border-2 border-emerald-500/40 p-2 flex items-center justify-center shadow-lg shadow-emerald-950/40 text-emerald-400 mb-2 group hover:border-emerald-400 transition-colors"
                >
                  <Hospital className="w-10 h-10 sm:w-12 sm:h-12 text-emerald-400" />
                </div>
                <span className="text-[10px] font-mono font-medium uppercase tracking-widest text-slate-400">
                  [ HOSPITAL LOGO ]
                </span>
              </div>

              {/* Title and System Name */}
              <h2 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider leading-snug">
                DR. JOSE N. RODRIGUEZ MEMORIAL
                <br />
                HOSPITAL AND SANITARIUM
              </h2>

              <div className="mt-2 inline-block px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                <span className="text-xs font-semibold text-emerald-300 tracking-wide uppercase">
                  PAYROLL AND BENEFITS MANAGEMENT SYSTEM
                </span>
              </div>
            </div>

            {/* Login Form Body */}
            <div className="p-6 sm:p-8 space-y-6">
              {/* Error Alert Box */}
              {errorMessage && (
                <div
                  id="login-error-alert"
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs sm:text-sm animate-shake"
                >
                  <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 font-medium">{errorMessage}</div>
                </div>
              )}

              {/* Success Alert Box */}
              {successMessage && (
                <div
                  id="login-success-alert"
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <div className="flex-1 font-medium">{successMessage}</div>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                {/* Employee ID / Username Field */}
                <div>
                  <label
                    htmlFor="username"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
                  >
                    Employee ID / Username
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      id="username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter username (e.g., hradmin)"
                      autoComplete="username"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                      required
                    />
                  </div>
                </div>

                {/* Password Field with Show/Hide Toggle */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="password"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-xs text-emerald-400 hover:text-emerald-300 hover:underline transition-colors focus:outline-none"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      autoComplete="current-password"
                      className="w-full pl-10 pr-11 py-2.5 bg-slate-900/90 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                      required
                    />
                    <button
                      id="btn-toggle-password"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white transition-colors focus:outline-none"
                      title={showPassword ? 'Hide Password' : 'Show Password'}
                      aria-label={showPassword ? 'Hide Password' : 'Show Password'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Remember Me Checkbox */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 text-xs sm:text-sm text-slate-300 cursor-pointer select-none">
                    <input
                      id="remember-me"
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-slate-800"
                    />
                    <span>Remember Me</span>
                  </label>
                </div>

                {/* Submit Login Button */}
                <button
                  id="btn-login-submit"
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm sm:text-base tracking-wide uppercase transition-all duration-150 shadow-lg shadow-emerald-900/40 hover:shadow-emerald-800/60 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-slate-900 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Verifying Credentials...</span>
                    </>
                  ) : (
                    <>
                      <span>LOGIN</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Demo Accounts Quick-Select for Easy Prototype Testing */}
              <div className="pt-4 border-t border-slate-700/60">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
                    Demo Role Accounts (Click to Auto-fill)
                  </span>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    4 Roles Available
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                  {DEMO_ACCOUNTS.map((acc, idx) => (
                    <button
                      key={acc.username}
                      type="button"
                      onClick={() => handleQuickFill(acc, idx)}
                      className={`p-2.5 rounded-lg border text-xs transition-all text-left flex flex-col justify-between ${
                        selectedDemoIndex === idx
                          ? 'bg-emerald-950/40 border-emerald-500 text-white ring-1 ring-emerald-500'
                          : 'bg-slate-900/60 border-slate-700/80 text-slate-300 hover:bg-slate-750 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-emerald-300">
                          {acc.role}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {acc.username}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1 truncate">
                        {acc.employeeName}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Prototype Security Disclaimer */}
            <div className="px-6 py-3 bg-slate-950/70 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span>Front-End Prototype Demonstration (SessionStorage Auth)</span>
              </div>
              <span className="text-slate-500 font-mono text-[10px]">v2.4</span>
            </div>
          </div>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl text-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700 mb-4">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <HelpCircle className="w-5 h-5 text-emerald-400" />
                <span>Password Recovery Notice</span>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-700/80 mb-5 text-sm leading-relaxed text-slate-300">
              <p className="font-medium text-white mb-2">
                Hospital Password Recovery Policy:
              </p>
              <p>
                Password recovery is not available in this front-end prototype.
                Please contact the <strong>Hospital HR Management Section</strong>{' '}
                or the <strong>System Administrator / MIS Division</strong> for account credentials assistance.
              </p>
              <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400">
                <span>Direct Contact: </span>
                <span className="text-emerald-400">mis-support@djnrmhs.gov.ph</span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl transition-colors focus:outline-none"
              >
                Understood / Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Institutional Footer */}
      <footer className="relative z-10 w-full border-t border-slate-800/80 bg-slate-950/80 px-4 sm:px-8 py-3 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div>
          © 2026 {HOSPITAL_INFO.name}. All Rights Reserved.
        </div>
        <div className="text-[11px] text-slate-400">
          DOH Health Facilities and Services Regulatory Bureau (HFSRB) Compliant
        </div>
      </footer>
    </div>
  );
};
