import { AlertTriangle, X } from 'lucide-react';

export default function ErrorAlert({ message, onDismiss, className = '' }) {
  if (!message) return null;
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-200 ${className}`}
    >
      <div className="flex items-center gap-2.5">
        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-rose-300 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
