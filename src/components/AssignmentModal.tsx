import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Assignment, AssignmentStatus, PriorityLevel } from '../types';
import type { AssignmentPayload } from '../services/api';
import { getTodayIso } from '../utils/dates';

const PRIORITIES: PriorityLevel[] = ['High', 'Medium', 'Low'];
const STATUSES: AssignmentStatus[] = ['Not Started', 'In Progress', 'Submitted'];

interface AssignmentModalProps {
  open: boolean;
  editingAssignment: Assignment | null;
  onClose: () => void;
  onSubmit: (payload: AssignmentPayload) => Promise<void>;
}

export function AssignmentModal({
  open,
  editingAssignment,
  onClose,
  onSubmit,
}: AssignmentModalProps) {
  const today = getTodayIso();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [assignedDate, setAssignedDate] = useState(today);
  const [deadline, setDeadline] = useState(today);
  const [priority, setPriority] = useState<PriorityLevel>('Medium');
  const [status, setStatus] = useState<AssignmentStatus>('Not Started');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingAssignment) {
      setTitle(editingAssignment.title);
      setSubject(editingAssignment.subject);
      setDescription(editingAssignment.description);
      setAssignedDate(editingAssignment.assignedDate);
      setDeadline(editingAssignment.deadline);
      setPriority(editingAssignment.priority);
      setStatus(editingAssignment.status);
    } else {
      setTitle('');
      setSubject('');
      setDescription('');
      setAssignedDate(today);
      setDeadline(today);
      setPriority('Medium');
      setStatus('Not Started');
    }
  }, [open, editingAssignment, today]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Assignment title is required.');
      return;
    }
    if (!subject.trim()) {
      setError('Subject name is required.');
      return;
    }
    if (!assignedDate || !deadline) {
      setError('Assigned date and submission deadline are required.');
      return;
    }
    if (deadline < assignedDate) {
      setError('Submission deadline cannot be earlier than assigned date.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        subject: subject.trim(),
        description: description.trim(),
        assignedDate,
        deadline,
        priority,
        status,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save assignment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assignment-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <h3 id="assignment-modal-title" className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {editingAssignment ? 'Edit Assignment' : 'Add New Assignment'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="assign-title" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Assignment Title *
              </label>
              <input
                id="assign-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Lab Report 3: Sorting"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="assign-subject" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Subject Name *
              </label>
              <input
                id="assign-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Data Structures"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="assign-desc" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Assignment Description
            </label>
            <textarea
              id="assign-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Submission requirements, rubric notes, or format details..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="assign-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Assigned Date *
              </label>
              <input
                id="assign-date"
                type="date"
                value={assignedDate}
                onChange={(e) => setAssignedDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="assign-deadline" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Submission Deadline *
              </label>
              <input
                id="assign-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="assign-priority" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Priority
              </label>
              <select
                id="assign-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="assign-status" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Status
              </label>
              <select
                id="assign-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as AssignmentStatus)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingAssignment ? 'Save Changes' : 'Add Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
