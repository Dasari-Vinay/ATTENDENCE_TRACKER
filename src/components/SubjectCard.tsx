import { AlertCircle, CheckCircle2, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { Subject } from '../types/attendance';
import {
  calculatePercentage,
  formatPercentage,
  getAttendanceAdvice,
} from '../utils/attendanceMath';

interface SubjectCardProps {
  subject: Subject;
  onMarkPresent: (id: string) => void;
  onMarkAbsent: (id: string) => void;
  onEdit: (subject: Subject) => void;
  onDelete: (subject: Subject) => void;
}

/**
 * Renders a single subject card with:
 * - Current attendance percentage (green when meeting target, red when below)
 * - Progress bar with a visual marker for the required percentage
 * - "Attended X of Y classes" counter
 * - Smart advice (how many classes can be missed or must be attended in a row)
 * - Quick actions to mark present, mark absent, edit, or delete
 */
export function SubjectCard({
  subject,
  onMarkPresent,
  onMarkAbsent,
  onEdit,
  onDelete,
}: SubjectCardProps) {
  const percentage = calculatePercentage(subject.attended, subject.total);
  const advice = getAttendanceAdvice(
    subject.attended,
    subject.total,
    subject.required
  );

  // Use semantic green when requirement is met, red when below requirement
  const statusColorClass = advice.isOnTrack
    ? 'text-emerald-600 dark:text-emerald-400'
    : 'text-rose-600 dark:text-rose-400';

  const barColorClass = advice.isOnTrack
    ? 'bg-emerald-600 dark:bg-emerald-500'
    : 'bg-rose-600 dark:bg-rose-500';

  return (
    <article className="flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 transition-colors">
      <div>
        {/* Card Header: Subject name + Edit / Delete buttons */}
        <div className="flex items-start justify-between gap-3">
          <h3
            className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2"
            title={subject.name}
          >
            {subject.name}
          </h3>

          <div className="flex items-center gap-1 shrink-0 -mr-1.5 -mt-1.5">
            <button
              type="button"
              onClick={() => onEdit(subject)}
              aria-label={`Edit ${subject.name}`}
              title="Edit subject"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(subject)}
              aria-label={`Delete ${subject.name}`}
              title="Delete subject"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Attendance Percentage + Unboxed Status Text */}
        <div className="mt-3 flex items-baseline justify-between gap-2 flex-wrap">
          <span
            className={`font-mono-tabular text-3xl font-bold tracking-tight ${statusColorClass}`}
          >
            {formatPercentage(percentage)}
          </span>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className={`font-medium ${statusColorClass}`}>
              {advice.isOnTrack ? 'On track' : 'Below target'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              Target {formatPercentage(subject.required)}
            </span>
          </div>
        </div>

        {/* Progress bar with a subtle tick mark showing the required threshold */}
        <div className="mt-3 relative">
          <div
            className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
            role="progressbar"
            aria-valuenow={Math.round(percentage)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${subject.name} attendance progress`}
          >
            <div
              className={`h-full rounded-full transition-[width] duration-300 ease-out ${barColorClass}`}
              style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
            />
          </div>

          {/* Threshold marker line when target is between 1% and 99% */}
          {subject.required > 0 && subject.required < 100 && (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-slate-400/70 dark:bg-slate-500/80 pointer-events-none"
              style={{ left: `${subject.required}%` }}
              title={`Required: ${formatPercentage(subject.required)}`}
              aria-hidden="true"
            />
          )}
        </div>

        {/* Attended X of Y classes */}
        <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 font-mono-tabular">
          Attended {subject.attended} of {subject.total}{' '}
          {subject.total === 1 ? 'class' : 'classes'}
        </p>
      </div>

      {/* Bottom section: Smart Advice + Mark Present / Absent actions */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-4">
        {/* Smart advice text paired with an accessible status icon */}
        <div className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {advice.isOnTrack ? (
            <CheckCircle2
              className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : (
            <AlertCircle
              className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />
          )}
          <span>{advice.message}</span>
        </div>

        {/* Quick attendance update buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onMarkPresent(subject.id)}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 active:scale-[0.98] dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60 border border-emerald-200/80 dark:border-emerald-800/70 transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Mark present</span>
          </button>

          <button
            type="button"
            onClick={() => onMarkAbsent(subject.id)}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium bg-rose-50 text-rose-700 hover:bg-rose-100 active:scale-[0.98] dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60 border border-rose-200/80 dark:border-rose-800/70 transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Mark absent</span>
          </button>
        </div>
      </div>
    </article>
  );
}
