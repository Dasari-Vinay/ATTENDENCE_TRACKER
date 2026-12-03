import type { Subject } from '../types/attendance';
import {
  calculatePercentage,
  formatPercentage,
  getAttendanceAdvice,
} from '../utils/attendanceMath';

interface OverallSummaryProps {
  subjects: Subject[];
}

/**
 * Displays the student's combined attendance across all subjects at the top of the page.
 * Calculates total classes attended vs. total classes held and counts how many subjects
 * currently meet their target percentage.
 */
export function OverallSummary({ subjects }: OverallSummaryProps) {
  // Sum attended and total classes across every subject
  const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const totalClasses = subjects.reduce((sum, s) => sum + s.total, 0);
  const totalMissed = totalClasses - totalAttended;

  const overallPercentage = calculatePercentage(totalAttended, totalClasses);

  // Count how many subjects currently meet their individual required threshold
  const onTrackCount = subjects.filter(
    (s) => getAttendanceAdvice(s.attended, s.total, s.required).isOnTrack
  ).length;

  const needsAttentionCount = subjects.length - onTrackCount;

  return (
    <section
      aria-label="Overall attendance summary"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 transition-colors"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left column: Overall percentage + progress bar */}
        <div className="md:col-span-6 space-y-3">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Overall Attendance
              </h2>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-mono-tabular text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {totalClasses > 0 ? formatPercentage(overallPercentage) : '0%'}
                </span>
                <span className="text-sm text-slate-600 dark:text-slate-400 font-mono-tabular">
                  Attended {totalAttended} of {totalClasses}{' '}
                  {totalClasses === 1 ? 'class' : 'classes'}
                </span>
              </div>
            </div>
          </div>

          {/* Overall progress bar */}
          <div
            className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
            role="progressbar"
            aria-valuenow={Math.round(overallPercentage)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall attendance percentage"
          >
            <div
              className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500 transition-[width] duration-300 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, overallPercentage))}%` }}
            />
          </div>
        </div>

        {/* Divider on desktop */}
        <div className="hidden md:block md:col-span-1 h-14 w-px bg-slate-200 dark:bg-slate-800 mx-auto" />

        {/* Right columns: Clean unboxed summary stats */}
        <div className="md:col-span-5 grid grid-cols-2 gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Subjects on track
            </p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-slate-900 dark:text-slate-100">
              {onTrackCount} of {subjects.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {needsAttentionCount === 0
                ? 'All meeting targets'
                : `${needsAttentionCount} below target`}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Class breakdown
            </p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-slate-900 dark:text-slate-100">
              {totalAttended} present
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
              {totalMissed} {totalMissed === 1 ? 'absence' : 'absences'} recorded
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
