import { CircleAlert, TriangleAlert, X } from 'lucide-react';

export default function AlertBanner({ message, type = 'warning', onClose, children }) {
  const isDanger = type === 'danger';
  const Icon = isDanger ? CircleAlert : TriangleAlert;

  return (
    <div role={isDanger ? 'alert' : 'status'} className="mb-6 flex items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm">
      <Icon size={18} strokeWidth={1.5} aria-hidden="true" className={`shrink-0 ${isDanger ? 'text-destructive' : 'text-warning'}`} />
      <p className="flex-1">{message}</p>
      {children}
      {onClose && (
        <button type="button" aria-label="Dismiss" onClick={onClose} className="text-muted-foreground hover:text-foreground">
          <X size={18} strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}
