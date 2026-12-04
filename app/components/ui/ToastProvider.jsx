'use client';

import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, X } from 'lucide-react';

const ToastContext = createContext(null);

const toastStyles = {
  success: {
    border: 'border-l-4 border-l-[#3730AA]',
    iconBg: 'bg-[#3730AA]/10 text-[#3730AA]',
    Icon: CheckCircle2,
  },
  error: {
    border: 'border-l-4 border-l-[#FF653F]',
    iconBg: 'bg-[#FF653F]/15 text-[#FF653F]',
    Icon: AlertCircle,
  },
  warning: {
    border: 'border-l-4 border-l-[#FFC85C]',
    iconBg: 'bg-[#FFC85C]/30 text-[#16115E]',
    Icon: AlertTriangle,
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type, title, description = '') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      setTimeout(() => removeToast(id), 3500);
    },
    [removeToast]
  );

  const toast = {
    success: (title, description) => addToast('success', title, description),
    error: (title, description) => addToast('error', title, description),
    warning: (title, description) => addToast('warning', title, description),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}

      {/* Top-Right Toast Stack */}
      <div className="fixed right-4 top-4 z-[60] flex w-full max-w-xs flex-col gap-2.5 print:hidden">
        {toasts.map((t) => {
          const style = toastStyles[t.type] || toastStyles.success;
          const IconComponent = style.Icon;

          return (
            <div
              key={t.id}
              className={`flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg transition-all ${style.border}`}
            >
              <div
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${style.iconBg}`}
              >
                <IconComponent className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#16115E]">{t.title}</p>
                {t.description && (
                  <p className="mt-0.5 text-xs text-slate-500">{t.description}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-[#16115E]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}