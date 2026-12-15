import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      role="region"
      aria-label="Notifications"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        const styles = isSuccess
          ? 'border-emerald-200 bg-white text-[#172033]'
          : isError
          ? 'border-rose-200 bg-white text-[#172033]'
          : 'border-[#E8ECF3] bg-white text-[#172033]';

        return (
          <div
            key={toast.id}
            className={`animate-fade-slide-up flex items-start gap-3 rounded-2xl border p-4 shadow-lg shadow-slate-900/5 ${styles}`}
            role="alert"
          >
            {isSuccess ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" />
            ) : isError ? (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4444]" />
            ) : (
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#635BFF]" />
            )}
            <p className="flex-1 text-sm font-medium leading-snug text-[#172033]">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-[#64748B] transition hover:bg-slate-100 hover:text-[#172033]"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
