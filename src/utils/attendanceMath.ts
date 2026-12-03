import type {
  AttendanceAdvice,
  SubjectFormValues,
  ValidationErrors,
} from '../types/attendance';

/**
 * Calculates the attendance percentage from attended and total classes.
 * Returns 0 when no classes have been held yet to avoid division by zero.
 */
export function calculatePercentage(attended: number, total: number): number {
  if (total <= 0) return 0;
  return (attended / total) * 100;
}

/**
 * Formats a percentage cleanly:
 * - Whole numbers show without decimals (e.g. 75%)
 * - Non-whole numbers show one decimal place (e.g. 78.6%)
 */
export function formatPercentage(percentage: number): string {
  const rounded = Math.round(percentage * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}

/**
 * Generates smart attendance advice for a single subject:
 * - If current attendance >= required: calculates how many classes can be missed
 *   without dropping below the required percentage.
 * - If current attendance < required: calculates how many consecutive classes
 *   must be attended to reach the required percentage.
 */
export function getAttendanceAdvice(
  attended: number,
  total: number,
  required: number
): AttendanceAdvice {
  // Handle the case where no classes have been recorded yet
  if (total === 0) {
    if (required === 0) {
      return {
        isOnTrack: true,
        message: 'No classes logged yet. Target is 0%.',
        count: null,
      };
    }
    return {
      isOnTrack: false,
      message: 'No classes logged yet — attend the next class to start at 100%.',
      count: 1,
    };
  }

  const currentPercentage = calculatePercentage(attended, total);
  // Small epsilon avoids floating-point rounding bugs (e.g., 74.99999999999999)
  const epsilon = 1e-9;
  const isOnTrack = currentPercentage + epsilon >= required;

  if (isOnTrack) {
    // If target is 0%, the student can miss any number of future classes
    if (required === 0) {
      return {
        isOnTrack: true,
        message: 'Target is 0% — your attendance meets the requirement.',
        count: null,
      };
    }

    // Solve: attended / (total + missable) >= required / 100
    // => missable <= (100 * attended) / required - total
    const maxMissable = Math.floor((100 * attended) / required + epsilon) - total;
    const safeToMiss = Math.max(0, maxMissable);

    if (safeToMiss === 0) {
      return {
        isOnTrack: true,
        message: "Right at the threshold — don't miss the next class.",
        count: 0,
      };
    }

    const classWord = safeToMiss === 1 ? 'class' : 'classes';
    return {
      isOnTrack: true,
      message: `You can miss ${safeToMiss} more ${classWord} and stay at or above ${formatPercentage(required)}.`,
      count: safeToMiss,
    };
  }

  // Below the required percentage:
  // If target is 100% and at least one class was already missed, 100% cannot be reached again
  if (required >= 100) {
    return {
      isOnTrack: false,
      message: '100% target cannot be reached once a class has been missed.',
      count: null,
    };
  }

  // Solve: (attended + needed) / (total + needed) >= required / 100
  // => needed >= (required * total - 100 * attended) / (100 - required)
  const rawNeeded = (required * total - 100 * attended) / (100 - required);
  const classesNeeded = Math.max(1, Math.ceil(rawNeeded - epsilon));
  const classWord = classesNeeded === 1 ? 'class' : 'classes';

  return {
    isOnTrack: false,
    message: `Attend ${classesNeeded} ${classWord} in a row to reach ${formatPercentage(required)}.`,
    count: classesNeeded,
  };
}

/**
 * Validates the Add / Edit Subject form inputs.
 * Returns an object containing field-specific error messages (empty if valid).
 */
export function validateSubjectInput(values: SubjectFormValues): ValidationErrors {
  const errors: ValidationErrors = {};

  // 1. Subject name is required
  if (!values.name.trim()) {
    errors.name = 'Subject name is required.';
  }

  // 2. Parse numeric fields
  const attended = Number(values.attended);
  const total = Number(values.total);
  const required = Number(values.required);

  // 3. Validate classes attended (non-negative whole number)
  if (values.attended.trim() === '' || Number.isNaN(attended)) {
    errors.attended = 'Enter the number of classes attended.';
  } else if (attended < 0) {
    errors.attended = 'Classes attended cannot be negative.';
  } else if (!Number.isInteger(attended)) {
    errors.attended = 'Classes attended must be a whole number.';
  }

  // 4. Validate total classes (non-negative whole number)
  if (values.total.trim() === '' || Number.isNaN(total)) {
    errors.total = 'Enter the total number of classes.';
  } else if (total < 0) {
    errors.total = 'Total classes cannot be negative.';
  } else if (!Number.isInteger(total)) {
    errors.total = 'Total classes must be a whole number.';
  }

  // 5. Attended cannot exceed total classes
  if (
    !errors.attended &&
    !errors.total &&
    attended > total
  ) {
    errors.attended = 'Classes attended cannot exceed total classes.';
  }

  // 6. Validate required percentage (0 to 100, non-negative)
  if (values.required.trim() === '' || Number.isNaN(required)) {
    errors.required = 'Enter a required attendance percentage.';
  } else if (required < 0 || required > 100) {
    errors.required = 'Required percentage must be between 0 and 100.';
  }

  return errors;
}
