import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { ToastContext } from './toastContext.js';

const VARIANT_CONFIG = {
  success: {
    barClass: 'bg-success',
    iconClass: 'text-success',
    Icon: CheckCircle2,
    duration: 5000,
    role: 'status',
  },
  danger: {
    barClass: 'bg-danger',
    iconClass: 'text-danger',
    Icon: AlertCircle,
    duration: 7000,
    role: 'alert',
  },
  info: {
    barClass: 'bg-primary',
    iconClass: 'text-primary',
    Icon: Info,
    duration: 5000,
    role: 'status',
  },
};

function ToastItem({ toast, onDismiss }) {
  const config = VARIANT_CONFIG[toast.variant] || VARIANT_CONFIG.info;
  const { Icon } = config;
  const timerRef = useRef(null);
  const remainingRef = useRef(config.duration);
  const startedAtRef = useRef(0);

  const startTimer = useCallback(() => {
    if (remainingRef.current <= 0) {
      onDismiss(toast.id);
      return;
    }
    startedAtRef.current = Date.now();
    timerRef.current = window.setTimeout(() => {
      onDismiss(toast.id);
    }, remainingRef.current);
  }, [onDismiss, toast.id]);

  const pauseTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
      remainingRef.current -= Date.now() - startedAtRef.current;
    }
  }, []);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [startTimer]);

  return (
    <div
      role={config.role}
      aria-live={config.role === 'alert' ? 'assertive' : 'polite'}
      onMouseEnter={pauseTimer}
      onMouseLeave={startTimer}
      className={cn(
        'relative flex items-start gap-3 w-full md:w-[360px] bg-white rounded-card border border-line shadow-dropdown overflow-hidden p-4 pl-5 pointer-events-auto transition-transform duration-200',
      )}
    >
      <span
        className={cn('absolute left-0 top-0 bottom-0 w-1', config.barClass)}
        aria-hidden="true"
      />
      <Icon className={cn('w-5 h-5 shrink-0 mt-0.5', config.iconClass)} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        {toast.title && (
          <p className="text-small font-semibold text-ink leading-5">{toast.title}</p>
        )}
        {toast.message && <p className="text-small text-muted leading-5 mt-0.5">{toast.message}</p>}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="w-7 h-7 -mr-1 -mt-1 rounded-control text-muted hover:text-ink hover:bg-neutral-tint inline-flex items-center justify-center shrink-0 cursor-pointer"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idCounter = useRef(1);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const push = useCallback((variant, title, message) => {
    const id = idCounter.current++;
    setToasts((prev) => {
      const next = [...prev, { id, variant, title, message }];
      return next.slice(-3);
    });
    return id;
  }, []);

  const api = useMemo(
    () => ({
      success: (title, message) => push('success', title, message),
      error: (title, message) => push('danger', title, message),
      info: (title, message) => push('info', title, message),
      dismiss,
    }),
    [push, dismiss],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="fixed z-50 top-4 left-4 right-4 md:top-auto md:left-auto md:bottom-6 md:right-6 flex flex-col items-center md:items-end gap-2.5 pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
