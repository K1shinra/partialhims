import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}> = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const getStyles = () => {
    switch (toast.type) {
      case 'success':
        return {
          bg: 'bg-emerald-900/90 text-white border-emerald-700',
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
        };
      case 'warning':
        return {
          bg: 'bg-amber-900/90 text-white border-amber-700',
          icon: <AlertTriangle className="w-4 h-4 text-amber-400" />,
        };
      case 'error':
        return {
          bg: 'bg-rose-900/90 text-white border-rose-700',
          icon: <AlertCircle className="w-4 h-4 text-rose-400" />,
        };
      default:
        return {
          bg: 'bg-slate-900/90 text-white border-slate-700',
          icon: <Info className="w-4 h-4 text-blue-400" />,
        };
    }
  };

  const style = getStyles();

  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-lg backdrop-blur-xs text-xs animate-in slide-in-from-bottom-2 duration-150 ${style.bg}`}
    >
      <div className="mt-0.5 flex-shrink-0">{style.icon}</div>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-white leading-tight">{toast.title}</div>
        <div className="text-slate-200 mt-0.5 leading-snug">{toast.message}</div>
      </div>
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-slate-400 hover:text-white p-0.5 rounded"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
