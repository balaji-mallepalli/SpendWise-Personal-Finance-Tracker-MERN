import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { Button } from './ui/button';

export default function Modal({ title, onClose, children }) {
  const titleId = useId();
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; });

  // Keep focus inside while open, then return it to whatever opened the dialog
  useEffect(() => {
    const opener = document.activeElement;
    panelRef.current.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCloseRef.current();
      if (e.key !== 'Tab') return;
      const focusable = panelRef.current.querySelectorAll('a[href], button:not(:disabled), input, select');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const atStart = document.activeElement === first || document.activeElement === panelRef.current;
      if (e.shiftKey && atStart) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      opener?.focus?.();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="animate-enter max-h-full w-full max-w-md overflow-y-auto rounded-2xl border bg-popover p-6 outline-none"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 id={titleId} className="text-lg font-medium">{title}</h2>
          <Button type="button" variant="ghost" size="icon" aria-label="Close" onClick={onClose} className="-mr-2">
            <X size={18} strokeWidth={1.5} />
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}
