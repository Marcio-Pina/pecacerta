import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import type { ToastType } from '../types/store';

const TOAST_STYLES: Record<
  ToastType,
  {
    border: string;
    iconBg: string;
    iconColor: string;
    titleColor: string;
  }
> = {
  success: {
    border: 'border-[#2AC38B]/50',
    iconBg: 'bg-[#2AC38B]/15',
    iconColor: 'text-[#0F7A55]',
    titleColor: 'text-[#0E1B2B]',
  },
  warning: {
    border: 'border-[#D97706]/45',
    iconBg: 'bg-[#D97706]/12',
    iconColor: 'text-[#B45309]',
    titleColor: 'text-[#0E1B2B]',
  },
  error: {
    border: 'border-[#C93A4D]/45',
    iconBg: 'bg-[#C93A4D]/12',
    iconColor: 'text-[#C93A4D]',
    titleColor: 'text-[#0E1B2B]',
  },
  info: {
    border: 'border-[#1A73E9]/40',
    iconBg: 'bg-[#1A73E9]/12',
    iconColor: 'text-[#1560C4]',
    titleColor: 'text-[#0E1B2B]',
  },
};

function ToastIcon({ type }: { type: ToastType }) {
  switch (type) {
    case 'success':
      return <CheckCircle2 className="h-5 w-5" aria-hidden="true" />;
    case 'warning':
      return <AlertTriangle className="h-5 w-5" aria-hidden="true" />;
    case 'error':
      return <XCircle className="h-5 w-5" aria-hidden="true" />;
    case 'info':
      return <Info className="h-5 w-5" aria-hidden="true" />;
  }
}

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <aside
      aria-label="Notificações"
      aria-live="polite"
      data-testid="toast-container"
      className="pointer-events-none fixed right-4 bottom-4 left-4 z-50 flex flex-col items-end gap-2.5 sm:left-auto sm:w-[370px]"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type];
        return (
          <div
            key={toast.id}
            role={toast.type === 'error' ? 'alert' : 'status'}
            data-testid={`toast-${toast.type}`}
            className={`pointer-events-auto animate-toast-in flex w-full items-start gap-3 rounded-xl border bg-white px-3.5 py-3 shadow-[0_14px_34px_rgba(14,27,43,0.16)] ${style.border}`}
          >
            <div
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.iconBg} ${style.iconColor}`}
            >
              <ToastIcon type={toast.type} />
            </div>
            <div className="min-w-0 flex-1">
              {toast.title && (
                <p className={`text-xs font-bold tracking-tight ${style.titleColor}`}>
                  {toast.title}
                </p>
              )}
              <p className="text-sm leading-snug text-[#4F5F73]">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Fechar notificação"
              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#4F5F73] transition-colors hover:bg-[#E6EAED] hover:text-[#0E1B2B] focus-visible:outline-2 focus-visible:outline-[#1A73E9]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </aside>
  );
}
