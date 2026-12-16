import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { assignmentsApi, tasksApi } from '../services/api';
import type { Assignment, Task } from '../types';
import { formatDisplayDate, getTodayIso } from '../utils/dates';
import { useToast } from '../context/ToastContext';

interface CalendarItem {
  id: string;
  kind: 'task' | 'assignment';
  title: string;
  meta: string;
  date: string;
  priority: string;
  status: string;
  isCompleted: boolean;
  isOverdue: boolean;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function CalendarPage() {
  const { showToast } = useToast();
  const today = getTodayIso();

  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [cursorDate, setCursorDate] = useState(() => new Date(`${today}T00:00:00`));
  const [selectedDate, setSelectedDate] = useState(today);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setError('');
      const [tRes, aRes] = await Promise.all([tasksApi.list(), assignmentsApi.list()]);
      setTasks(tRes.tasks);
      setAssignments(aRes.assignments);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load calendar items.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const itemsByDate = useMemo(() => {
    const map = new Map<string, CalendarItem[]>();
    const add = (item: CalendarItem) => {
      const list = map.get(item.date) ?? [];
      list.push(item);
      map.set(item.date, list);
    };

    tasks.forEach((t) => {
      const done = t.status === 'Completed';
      add({
        id: t.id,
        kind: 'task',
        title: t.title,
        meta: `${t.category} · ${t.priority}`,
        date: t.dueDate,
        priority: t.priority,
        status: t.status,
        isCompleted: done,
        isOverdue: !done && t.dueDate < today,
      });
    });

    assignments.forEach((a) => {
      const done = a.status === 'Submitted';
      add({
        id: a.id,
        kind: 'assignment',
        title: a.title,
        meta: `${a.subject} · Assignment`,
        date: a.deadline,
        priority: a.priority,
        status: a.status,
        isCompleted: done,
        isOverdue: !done && a.deadline < today,
      });
    });

    return map;
  }, [tasks, assignments, today]);

  const calendarDays = useMemo(() => {
    if (viewMode === 'week') {
      const start = new Date(cursorDate);
      start.setDate(start.getDate() - start.getDay());
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return { date: d, iso: toIsoDate(d), inCurrentMonth: true };
      });
    }

    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);

    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      return {
        date: d,
        iso: toIsoDate(d),
        inCurrentMonth: d.getMonth() === month,
      };
    });
  }, [cursorDate, viewMode]);

  const handleNavigate = (direction: -1 | 1) => {
    const next = new Date(cursorDate);
    if (viewMode === 'month') {
      next.setMonth(next.getMonth() + direction);
    } else {
      next.setDate(next.getDate() + direction * 7);
    }
    setCursorDate(next);
  };

  const handleToday = () => {
    const now = new Date(`${today}T00:00:00`);
    setCursorDate(now);
    setSelectedDate(today);
  };

  const handleToggleItem = async (item: CalendarItem) => {
    try {
      if (item.kind === 'task') {
        const nextStatus = item.isCompleted ? 'Pending' : 'Completed';
        await tasksApi.updateStatus(item.id, nextStatus);
      } else {
        const nextStatus = item.isCompleted ? 'In Progress' : 'Submitted';
        await assignmentsApi.updateStatus(item.id, nextStatus);
      }
      showToast('Status updated.', 'success');
      await loadData();
    } catch {
      showToast('Could not update status.', 'error');
    }
  };

  const selectedItems = itemsByDate.get(selectedDate) ?? [];

  const headerLabel =
    viewMode === 'month'
      ? cursorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : `Week of ${formatDisplayDate(calendarDays[0]?.iso ?? today)}`;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Calendar &amp; Deadlines
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Select any date to inspect scheduled tasks and assignment submission deadlines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'month'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              Month
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'week'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              Week
            </button>
          </div>

          <button
            type="button"
            onClick={handleToday}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Today
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Calendar Grid */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {headerLabel}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleNavigate(-1)}
                aria-label="Previous period"
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleNavigate(1)}
                aria-label="Next period"
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-200 pb-2 text-center text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {WEEKDAYS.map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          {loading ? (
            <div className="mt-4 h-72 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
          ) : (
            <div className="mt-2 grid grid-cols-7 gap-1.5">
              {calendarDays.map((cell) => {
                const dayItems = itemsByDate.get(cell.iso) ?? [];
                const isToday = cell.iso === today;
                const isSelected = cell.iso === selectedDate;
                const hasOverdue = dayItems.some((item) => item.isOverdue);

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => setSelectedDate(cell.iso)}
                    className={`flex flex-col items-start rounded-lg border p-2 text-left transition-colors ${
                      viewMode === 'week' ? 'min-h-36' : 'min-h-20 sm:min-h-24'
                    } ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40'
                        : isToday
                        ? 'border-indigo-300 bg-indigo-50/40 dark:border-indigo-700 dark:bg-indigo-950/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/60'
                    } ${!cell.inCurrentMonth ? 'opacity-45' : ''}`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isToday
                            ? 'rounded bg-blue-600 px-1.5 py-0.5 text-white'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {cell.date.getDate()}
                      </span>
                      {hasOverdue && (
                        <AlertCircle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                      )}
                    </div>

                    <div className="mt-1.5 w-full space-y-1">
                      {dayItems.slice(0, viewMode === 'week' ? 4 : 2).map((item) => (
                        <div
                          key={`${item.kind}-${item.id}`}
                          className={`truncate rounded px-1.5 py-0.5 text-[10px] font-medium ${
                            item.isCompleted
                              ? 'bg-emerald-50 text-emerald-700 line-through dark:bg-emerald-950/50 dark:text-emerald-300'
                              : item.isOverdue
                              ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                              : item.kind === 'assignment'
                              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                              : 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                          }`}
                        >
                          {item.title}
                        </div>
                      ))}
                      {dayItems.length > (viewMode === 'week' ? 4 : 2) && (
                        <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                          +{dayItems.length - (viewMode === 'week' ? 4 : 2)} more
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Selected Date Agenda */}
        <aside className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
            <CalendarIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {selectedDate === today ? 'Today' : formatDisplayDate(selectedDate)}
              </h2>
              <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {selectedItems.length} scheduled {selectedItems.length === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>

          {selectedItems.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
              No tasks or assignment deadlines on {formatDisplayDate(selectedDate)}.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {selectedItems.map((item) => (
                <li key={`${item.kind}-${item.id}`} className="py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold ${
                          item.isCompleted
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {item.meta} · {item.status}
                      </p>
                      {item.isOverdue && (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                          <AlertCircle className="h-3.5 w-3.5" />
                          Overdue
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleItem(item)}
                      title={item.isCompleted ? 'Reopen' : 'Mark complete'}
                      aria-label={item.isCompleted ? 'Reopen item' : 'Mark item complete'}
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border transition-colors ${
                        item.isCompleted
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white hover:border-blue-600 dark:border-slate-600 dark:bg-slate-950'
                      }`}
                    >
                      {item.isCompleted && <Check className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
