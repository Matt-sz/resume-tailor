import { AlertCircle, Check } from 'lucide-react';

export interface ToastItem {
  id: number;
  message: string;
  tone: 'success' | 'error';
}

interface ToastProps {
  toasts: ToastItem[];
}

export function ToastContainer({ toasts }: ToastProps) {
  if (toasts.length === 0) return null;
  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${toast.tone === 'error' ? 'toast--error' : ''}`}
        >
          {toast.tone === 'error' ? <AlertCircle size={14} /> : <Check size={14} />}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
