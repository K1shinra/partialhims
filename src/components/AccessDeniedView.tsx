import React from 'react';
import { ShieldAlert, ArrowLeft, Lock, Hospital } from 'lucide-react';
import { AuthUser, ActiveView } from '../types';

interface AccessDeniedViewProps {
  currentUser: AuthUser | null;
  attemptedView: ActiveView;
  onReturnToDashboard: () => void;
}

export const AccessDeniedView: React.FC<AccessDeniedViewProps> = ({
  currentUser,
  attemptedView,
  onReturnToDashboard,
}) => {
  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[70vh] text-center">
      <div className="bg-white border border-rose-200 rounded-2xl shadow-xl p-8 sm:p-12 max-w-lg w-full">
        {/* Warning Icon */}
        <div className="w-20 h-20 rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-600 flex items-center justify-center mx-auto mb-6 shadow-md shadow-rose-100">
          <ShieldAlert className="w-10 h-10" />
        </div>

        {/* Title */}
        <span className="text-xs font-mono font-bold tracking-widest text-rose-600 uppercase bg-rose-100/70 px-3 py-1 rounded-full">
          HTTP 403 • FORBIDDEN
        </span>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-4 tracking-tight">
          ACCESS DENIED
        </h2>

        <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
          Your account does not have permission to access this page.
        </p>

        {/* User Role Badge & Attempted Route Details */}
        <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-xl text-left text-xs space-y-2">
          <div className="flex items-center justify-between text-slate-600">
            <span className="font-semibold text-slate-500">Current User:</span>
            <span className="font-bold text-slate-800">{currentUser?.employeeName || 'Authenticated User'}</span>
          </div>
          <div className="flex items-center justify-between text-slate-600">
            <span className="font-semibold text-slate-500">Assigned Role:</span>
            <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              {currentUser?.role || 'Guest'}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-600">
            <span className="font-semibold text-slate-500">Requested View:</span>
            <span className="font-mono text-slate-700">{attemptedView}</span>
          </div>
        </div>

        <p className="text-xs text-slate-500 mt-4">
          If you believe you should have access to this hospital module, please request authorization from the Hospital HR Administrator or MIS Department.
        </p>

        {/* Action Button */}
        <div className="mt-8">
          <button
            id="btn-return-dashboard"
            type="button"
            onClick={onReturnToDashboard}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
};
