import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type {
  Subject,
  SubjectFormValues,
  ValidationErrors,
} from '../types/attendance';
import { validateSubjectInput } from '../utils/attendanceMath';

interface SubjectModalProps {
  isOpen: boolean;
  /** When provided, the modal edits this subject; when null, it creates a new one */
  editingSubject: Subject | null;
  onClose: () => void;
  onSave: (values: {
    name: string;
    attended: number;
    total: number;
    required: number;
  }) => void;
}

/**
 * Modal dialog used for both adding a new subject and editing an existing one.
 * Validates all inputs before saving so invalid numbers cannot be stored.
 */
export function SubjectModal({
  isOpen,
  editingSubject,
  onClose,
  onSave,
}: SubjectModalProps) {
  const [formValues, setFormValues] = useState<SubjectFormValues>({
    name: '',
    attended: '0',
    total: '0',
    required: '75',
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Sync form values whenever the modal opens or switches between Add / Edit
  useEffect(() => {
    if (!isOpen) return;

    if (editingSubject) {
      setFormValues({
        name: editingSubject.name,
        attended: String(editingSubject.attended),
        total: String(editingSubject.total),
        required: String(editingSubject.required),
      });
    } else {
      setFormValues({
        name: '',
        attended: '0',
        total: '0',
        required: '75',
      });
    }
    setErrors({});

    // Move focus to the first field after the dialog renders
    const timer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(timer);
  }, [isOpen, editingSubject]);

  // Allow closing the modal with the Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFieldChange = (field: keyof SubjectFormValues, value: string) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    // Clear the error for this field as soon as the user starts fixing it
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const validationErrors = validateSubjectInput(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave({
      name: formValues.name.trim(),
      attended: Number(formValues.attended),
      total: Number(formValues.total),
      required: Number(formValues.required),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subject-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4">
          <h2
            id="subject-modal-title"
            className="text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            {editingSubject ? 'Edit Subject' : 'Add Subject'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {/* Subject Name */}
          <div>
            <label
              htmlFor="subject-name"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Subject name
            </label>
            <input
              ref={nameInputRef}
              id="subject-name"
              type="text"
              placeholder="e.g. Data Structures"
              value={formValues.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
              aria-invalid={Boolean(errors.name)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-500"
            />
            {errors.name && (
              <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                {errors.name}
              </p>
            )}
          </div>

          {/* Attended & Total Classes side-by-side */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="classes-attended"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Classes attended
              </label>
              <input
                id="classes-attended"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={formValues.attended}
                onChange={(e) => handleFieldChange('attended', e.target.value)}
                aria-invalid={Boolean(errors.attended)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono-tabular text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-500"
              />
              {errors.attended && (
                <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                  {errors.attended}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="total-classes"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Total classes
              </label>
              <input
                id="total-classes"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={formValues.total}
                onChange={(e) => handleFieldChange('total', e.target.value)}
                aria-invalid={Boolean(errors.total)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono-tabular text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-500"
              />
              {errors.total && (
                <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                  {errors.total}
                </p>
              )}
            </div>
          </div>

          {/* Required Attendance Percentage */}
          <div>
            <label
              htmlFor="required-percentage"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Required attendance (%)
            </label>
            <input
              id="required-percentage"
              type="number"
              min={0}
              max={100}
              step="any"
              inputMode="decimal"
              value={formValues.required}
              onChange={(e) => handleFieldChange('required', e.target.value)}
              aria-invalid={Boolean(errors.required)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono-tabular text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-500"
            />
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Defaults to 75%. Must be between 0 and 100.
            </p>
            {errors.required && (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.required}
              </p>
            )}
          </div>

          {/* Form Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {editingSubject ? 'Save Changes' : 'Add Subject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
