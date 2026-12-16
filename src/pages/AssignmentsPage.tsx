import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Edit2,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { assignmentsApi, type AssignmentPayload } from '../services/api';
import type { Assignment, AssignmentStatus, PriorityLevel } from '../types';
import { useToast } from '../context/ToastContext';
import { formatDisplayDate, getTodayIso } from '../utils/dates';
import { AssignmentModal } from '../components/AssignmentModal';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface OutletContextValue {
  refreshNotifications?: () => Promise<void>;
}

export function AssignmentsPage() {
  const { showToast } = useToast();
  const outletCtx = useOutletContext<OutletContextValue | null>();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [sort, setSort] = useState('deadline');

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Assignment | null>(null);
  const [deleting, setDeleting] = useState(false);

  const today = getTodayIso();

  const loadAssignments = useCallback(async () => {
    try {
      setError('');
      const res = await assignmentsApi.list({
        search: search.trim() || undefined,
        subject,
        status,
        priority,
        sort,
      });
      setAssignments(res.assignments);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load assignments.');
    } finally {
      setLoading(false);
    }
  }, [search, subject, status, priority, sort]);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const subjectsList = useMemo(() => {
    const unique = new Set<string>();
    assignments.forEach((a) => {
      if (a.subject) unique.add(a.subject);
    });
    return ['All', ...Array.from(unique).sort((a, b) => a.localeCompare(b))];
  }, [assignments]);

  const pendingAssignments = assignments.filter((a) => a.status !== 'Submitted');
  const submittedAssignments = assignments.filter((a) => a.status === 'Submitted');

  const hasActiveFilters =
    Boolean(search.trim()) ||
    subject !== 'All' ||
    status !== 'All' ||
    priority !== 'All' ||
    sort !== 'deadline';

  const clearFilters = () => {
    setSearch('');
    setSubject('All');
    setStatus('All');
    setPriority('All');
    setSort('deadline');
  };

  const handleSave = async (payload: AssignmentPayload) => {
    if (editingAssignment) {
      await assignmentsApi.update(editingAssignment.id, payload);
      showToast('Assignment updated successfully.', 'success');
    } else {
      await assignmentsApi.create(payload);
      showToast('Assignment added successfully.', 'success');
    }
    await loadAssignments();
    outletCtx?.refreshNotifications?.();
  };

  const handleStatusChange = async (assignment: Assignment, nextStatus: AssignmentStatus) => {
    try {
      await assignmentsApi.updateStatus(assignment.id, nextStatus);
      showToast(
        nextStatus === 'Submitted'
          ? `Assignment "${assignment.title}" marked as submitted.`
          : `Assignment "${assignment.title}" updated to ${nextStatus}.`,
        'success'
      );
      await loadAssignments();
      outletCtx?.refreshNotifications?.();
    } catch {
      showToast('Could not update assignment status.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await assignmentsApi.remove(deleteTarget.id);
      showToast(`Assignment "${deleteTarget.title}" deleted.`, 'success');
      setDeleteTarget(null);
      await loadAssignments();
      outletCtx?.refreshNotifications?.();
    } catch {
      showToast('Failed to delete assignment.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const renderCard = (item: Assignment) => {
    const isSubmitted = item.status === 'Submitted';
    const isOverdue = !isSubmitted && item.deadline < today;

    return (
      <article
        key={item.id}
        className={`rounded-xl border p-5 transition-colors ${
          isOverdue
            ? 'border-rose-300 bg-rose-50/40 dark:border-rose-900/70 dark:bg-rose-950/20'
            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
        }`}
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              {isOverdue && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Overdue Deadline
                </span>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                {item.subject}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  item.priority === 'High'
                    ? 'font-semibold text-rose-600 dark:text-rose-400'
                    : item.priority === 'Medium'
                    ? 'font-semibold text-amber-600 dark:text-amber-400'
                    : 'font-medium'
                }
              >
                {item.priority} Priority
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Assigned {formatDisplayDate(item.assignedDate)}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-mono font-medium tabular-nums ${
                  isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                Deadline {formatDisplayDate(item.deadline)}
              </span>
            </div>

            {item.description && (
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              aria-label={`Change status for ${item.title}`}
              value={item.status}
              onChange={(e) => handleStatusChange(item, e.target.value as AssignmentStatus)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Submitted">Submitted</option>
            </select>

            {!isSubmitted && (
              <button
                type="button"
                onClick={() => handleStatusChange(item, 'Submitted')}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 whitespace-nowrap dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Mark Submitted
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setEditingAssignment(item);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Edit2 className="h-3.5 w-3.5" />
              Edit
            </button>

            <button
              type="button"
              onClick={() => setDeleteTarget(item)}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:bg-slate-800 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Assignment Management
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track subject coursework, upcoming submission deadlines, and completed submissions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingAssignment(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Assignment
        </button>
      </div>

      {/* Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by subject or title..."
              aria-label="Search assignments by subject or title"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              aria-label="Filter by subject"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {subjectsList.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Subjects' : s}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by status"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="All">All Statuses</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Submitted">Submitted</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'All' | PriorityLevel)}
              aria-label="Filter by priority"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="All">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort assignments"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="deadline">Sort: Deadline</option>
              <option value="priority">Sort: Priority</option>
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-3 flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Filters
            </button>
          </div>
        )}
      </section>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
          {error}
        </div>
      ) : assignments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {hasActiveFilters
              ? 'No assignments match your current filters.'
              : 'No assignments added yet! Track your subject submissions and deadlines here.'}
          </p>
          <div className="mt-4">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditingAssignment(null);
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Add Assignment
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Pending Assignments Section */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Pending Assignments ({pendingAssignments.length})
              </h2>
            </div>
            {pendingAssignments.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                All listed assignments have been submitted.
              </p>
            ) : (
              <div className="space-y-3">{pendingAssignments.map(renderCard)}</div>
            )}
          </section>

          {/* Submitted Assignments Section */}
          {submittedAssignments.length > 0 && (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Submitted Assignments ({submittedAssignments.length})
                </h2>
              </div>
              <div className="space-y-3">{submittedAssignments.map(renderCard)}</div>
            </section>
          )}
        </div>
      )}

      <AssignmentModal
        open={modalOpen}
        editingAssignment={editingAssignment}
        onClose={() => {
          setModalOpen(false);
          setEditingAssignment(null);
        }}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Assignment"
        description={`Are you sure you want to delete "${deleteTarget?.title ?? ''}"? This action cannot be undone.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
