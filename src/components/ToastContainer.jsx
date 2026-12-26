import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';

export default function ToastContainer() {
  const { toasts } = useAppData();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'error' ? XCircle : toast.type === 'info' ? Info : CheckCircle2;
        return (
          <div key={toast.id} className={`toast ${toast.type}`} role="status">
            <Icon
              size={18}
              style={{
                flexShrink: 0,
                color:
                  toast.type === 'error'
                    ? '#f87171'
                    : toast.type === 'info'
                    ? '#c4b5fd'
                    : '#34d399',
              }}
            />
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
