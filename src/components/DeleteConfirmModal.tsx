import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import type { Subject } from '../types/attendance';

interface DeleteConfirmModalProps {
  subject: Subject | null;
  onCancel: () => void;
  onConfirm: (id: string) => void;
}

/**
 * Custom confirmation dialog before deleting a subject.
 * Avoids browser window.confirm() which can be blocked inside embedded frames.
 */
export function DeleteConfirmModal({
  subject,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!subject) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [subject, onCancel]);

  if (!subject) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 flex items-center justify-center shrink-0 text-rose-600 dark:text-rose-400">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="delete-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Delete "{subject.name}"?
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              This will permanently remove this subject and its attendance count of{' '}
              <span className="font-mono-tabular">
                {subject.attended}/{subject.total}
              </span>
              .
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(subject.id)}
            className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
