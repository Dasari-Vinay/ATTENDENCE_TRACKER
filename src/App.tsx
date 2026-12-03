import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Moon, Plus, Search, Sun } from 'lucide-react';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { OverallSummary } from './components/OverallSummary';
import { SubjectCard } from './components/SubjectCard';
import { SubjectModal } from './components/SubjectModal';
import type { FilterStatus, Subject } from './types/attendance';
import { getAttendanceAdvice } from './utils/attendanceMath';

// Keys used to save user data in the browser's localStorage
const STORAGE_KEY_SUBJECTS = 'attendance_tracker_subjects_v1';
const STORAGE_KEY_THEME = 'attendance_tracker_theme_v1';

type ThemeMode = 'light' | 'dark';

/**
 * Safely reads saved subjects from localStorage on initial load.
 * Falls back to an empty array if nothing is saved or data is invalid.
 */
function loadSavedSubjects(): Subject[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SUBJECTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // Ensure every loaded item has valid numbers and required fields
    return parsed.filter(
      (item): item is Subject =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.attended === 'number' &&
        typeof item.total === 'number' &&
        typeof item.required === 'number' &&
        item.attended >= 0 &&
        item.total >= 0 &&
        item.attended <= item.total &&
        item.required >= 0 &&
        item.required <= 100
    );
  } catch {
    return [];
  }
}

/**
 * Reads the user's saved theme preference, or checks their OS dark-mode setting.
 */
function loadInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_THEME);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

/**
 * Generates a unique ID for each new subject.
 */
function createSubjectId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `subject_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  // Main list of subjects, initialized directly from localStorage
  const [subjects, setSubjects] = useState<Subject[]>(loadSavedSubjects);

  // Light / Dark theme state
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);

  // Search and status filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');

  // Modal states for Add/Edit and Delete confirmation
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null);

  // Save subjects to localStorage whenever the list changes
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY_SUBJECTS,
        JSON.stringify(subjects)
      );
    } catch {
      // Ignore quota or private-browsing storage errors
    }
  }, [subjects]);

  // Apply the "dark" class to <html> and persist the theme choice
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY_THEME, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Filter subjects by search text and On-track / Below-target status
  const filteredSubjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return subjects.filter((subject) => {
      const matchesQuery =
        query === '' || subject.name.toLowerCase().includes(query);
      if (!matchesQuery) return false;

      if (statusFilter === 'all') return true;

      const { isOnTrack } = getAttendanceAdvice(
        subject.attended,
        subject.total,
        subject.required
      );
      return statusFilter === 'on-track' ? isOnTrack : !isOnTrack;
    });
  }, [subjects, searchQuery, statusFilter]);

  // --- CRUD Handlers ---

  const openAddModal = () => {
    setEditingSubject(null);
    setIsSubjectModalOpen(true);
  };

  const openEditModal = (subject: Subject) => {
    setEditingSubject(subject);
    setIsSubjectModalOpen(true);
  };

  const handleSaveSubject = (values: {
    name: string;
    attended: number;
    total: number;
    required: number;
  }) => {
    if (editingSubject) {
      // Update existing subject
      setSubjects((prev) =>
        prev.map((item) =>
          item.id === editingSubject.id ? { ...item, ...values } : item
        )
      );
    } else {
      // Create new subject
      const newSubject: Subject = {
        id: createSubjectId(),
        name: values.name,
        attended: values.attended,
        total: values.total,
        required: values.required,
        createdAt: Date.now(),
      };
      setSubjects((prev) => [newSubject, ...prev]);
    }
    setIsSubjectModalOpen(false);
    setEditingSubject(null);
  };

  // Adds 1 attended class and 1 total class
  const handleMarkPresent = (id: string) => {
    setSubjects((prev) =>
      prev.map((subject) =>
        subject.id === id
          ? {
              ...subject,
              attended: subject.attended + 1,
              total: subject.total + 1,
            }
          : subject
      )
    );
  };

  // Adds 1 total class without increasing attended classes
  const handleMarkAbsent = (id: string) => {
    setSubjects((prev) =>
      prev.map((subject) =>
        subject.id === id
          ? {
              ...subject,
              total: subject.total + 1,
            }
          : subject
      )
    );
  };

  // Removes a subject after the user confirms deletion
  const handleConfirmDelete = (id: string) => {
    setSubjects((prev) => prev.filter((subject) => subject.id !== id));
    setSubjectToDelete(null);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0">
            Attendance Tracker
          </h1>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'light'
                  ? 'Switch to dark mode'
                  : 'Switch to light mode'
              }
              title={
                theme === 'light'
                  ? 'Switch to dark mode'
                  : 'Switch to light mode'
              }
              className="min-h-[40px] px-3 py-2 inline-flex items-center gap-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">Light</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="min-h-[40px] px-4 py-2 inline-flex items-center gap-1.5 rounded-xl text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Add Subject</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {subjects.length === 0 ? (
          /* Friendly Empty State when no subjects exist */
          <section
            aria-label="Empty state"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-12 text-center max-w-xl mx-auto my-6"
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <BookOpen className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-slate-900 dark:text-slate-100">
              No subjects added yet
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Add your classes to track attendance percentages, see how many
              classes you can safely miss, and stay above your target.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={openAddModal}
                className="min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2 rounded-xl text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Add Your First Subject</span>
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Overall Attendance Summary at the top */}
            <OverallSummary subjects={subjects} />

            {/* Search & Status Filter Toolbar */}
            <section
              aria-label="Filter subjects"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              {/* Search input */}
              <div className="relative flex-1 max-w-sm">
                <Search
                  className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search subjects..."
                  aria-label="Search subjects"
                  className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-500"
                />
              </div>

              {/* Segmented filter buttons */}
              <div
                className="inline-flex items-center p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start sm:self-auto"
                role="group"
                aria-label="Filter by attendance status"
              >
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'on-track', label: 'On track' },
                    { key: 'below-target', label: 'Below target' },
                  ] as const
                ).map((option) => {
                  const isActive = statusFilter === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setStatusFilter(option.key)}
                      className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Subject Cards Grid */}
            {filteredSubjects.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No subjects match your current search or filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                  className="mt-3 min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <section
                aria-label="Subjects list"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {filteredSubjects.map((subject) => (
                  <SubjectCard
                    key={subject.id}
                    subject={subject}
                    onMarkPresent={handleMarkPresent}
                    onMarkAbsent={handleMarkAbsent}
                    onEdit={openEditModal}
                    onDelete={setSubjectToDelete}
                  />
                ))}
              </section>
            )}
          </>
        )}
      </main>

      {/* Add / Edit Subject Modal */}
      <SubjectModal
        isOpen={isSubjectModalOpen}
        editingSubject={editingSubject}
        onClose={() => {
          setIsSubjectModalOpen(false);
          setEditingSubject(null);
        }}
        onSave={handleSaveSubject}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        subject={subjectToDelete}
        onCancel={() => setSubjectToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
