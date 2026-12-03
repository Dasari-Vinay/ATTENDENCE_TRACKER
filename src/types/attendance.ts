/**
 * Data types used across the Attendance Tracker app.
 * Keeping types in one file makes the state structure easy to understand.
 */

export interface Subject {
  /** Unique identifier generated when the subject is created */
  id: string;
  /** Name of the course or subject (e.g., "Linear Algebra") */
  name: string;
  /** Number of classes the student has attended so far */
  attended: number;
  /** Total number of classes conducted so far */
  total: number;
  /** Minimum required attendance percentage (default is 75) */
  required: number;
  /** Timestamp for tracking creation order */
  createdAt: number;
}

export interface SubjectFormValues {
  name: string;
  attended: string;
  total: string;
  required: string;
}

export interface ValidationErrors {
  name?: string;
  attended?: string;
  total?: string;
  required?: string;
}

export interface AttendanceAdvice {
  /** True when the current percentage meets or exceeds the required target */
  isOnTrack: boolean;
  /** Human-readable recommendation tailored to this subject's numbers */
  message: string;
  /** Exact whole number of classes to miss or attend (null if N/A) */
  count: number | null;
}

export type FilterStatus = 'all' | 'on-track' | 'below-target';
