import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  ListTodo,
  Plus,
  Check,
  ArrowRight,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { dashboardApi, tasksApi, type TaskPayload } from '../services/api';
import type {
  ActivityItem,
  DashboardCharts,
  DashboardStats,
  DeadlineItem,
  Task,
  TaskStatus,
} from '../types';
import { formatDisplayDate, formatFullTodayDate, formatRelativeTime } from '../utils/dates';
import { TaskModal } from '../components/TaskModal';

interface OutletContextValue {
  refreshNotifications?: () => Promise<void>;
}

export function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const outletCtx = useOutletContext<OutletContextValue | null>();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [todaysTasks, setTodaysTasks] = useState<Task[]>([]);
  const [charts, setCharts] = useState<DashboardCharts | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [deadlines, setDeadlines] = useState<DeadlineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setError('');
      const [statsRes, actRes, deadlineRes] = await Promise.all([
        dashboardApi.getStats(),
        dashboardApi.getRecentActivities(),
        dashboardApi.getUpcomingDeadlines(),
      ]);
      setStats(statsRes.stats);
      setTodaysTasks(statsRes.todaysTasksList);
      setCharts(statsRes.charts);
      setActivities(actRes.activities);
      setDeadlines(deadlineRes.deadlines);
      outletCtx?.refreshNotifications?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [outletCtx]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleQuickCreateTask = async (payload: TaskPayload) => {
    await tasksApi.create(payload);
    showToast('Task created successfully.', 'success');
    await loadDashboard();
  };

  const handleToggleTaskComplete = async (task: Task) => {
    const nextStatus: TaskStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await tasksApi.updateStatus(task.id, nextStatus);
      showToast(
        nextStatus === 'Completed' ? `Completed "${task.title}".` : `Moved "${task.title}" to Pending.`,
        'success'
      );
      await loadDashboard();
    } catch {
      showToast('Failed to update task status.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
        <p className="font-semibold">Failed to load dashboard</p>
        <p className="mt-1">{error}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats?.totalTasks ?? 0,
      icon: ListTodo,
      accent: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: 'Pending Tasks',
      value: stats?.pendingTasks ?? 0,
      icon: Clock,
      accent: 'text-indigo-600 dark:text-indigo-400',
    },
    {
      label: 'Completed Tasks',
      value: stats?.completedTasks ?? 0,
      icon: CheckCircle2,
      accent: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Overdue Tasks',
      value: stats?.overdueTasks ?? 0,
      icon: AlertCircle,
      accent: 'text-rose-600 dark:text-rose-400',
    },
    {
      label: "Today's Tasks",
      value: stats?.todaysTasks ?? 0,
      icon: CalendarClock,
      accent: 'text-amber-600 dark:text-amber-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {formatFullTodayDate()} · {user?.studentType}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.name}!
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Focus on one meaningful academic milestone at a time—consistency compounds across the semester.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Quick Add Task
        </button>
      </section>

      {/* 5 Dynamic Statistic Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </div>
              <p className="mt-3 font-mono text-3xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                {card.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Productivity Overview + Progress */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Weekly Productivity Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Completed vs. pending tasks across the past 4 weeks
              </p>
            </div>
            <Link
              to="/productivity"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              Full Analytics
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.weeklyProductivity ?? []} margin={{ top: 5, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="completed" name="Completed" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#818cf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Completion Progress
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Calculated from all saved tasks
            </p>

            <div className="mt-6">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-4xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
                  {stats?.completionPercentage ?? 0}%
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {stats?.completedTasks ?? 0} / {stats?.totalTasks ?? 0} tasks
                </span>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${stats?.completionPercentage ?? 0}%` }}
                />
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-sm dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Daily completion rate</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                  {stats?.dailyCompletionRate ?? 0}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Pending assignments</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                  {stats?.pendingAssignments ?? 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Submitted assignments</span>
                <span className="font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {stats?.submittedAssignments ?? 0}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
            <Link
              to="/assignments"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Manage Assignments
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Today's Tasks, Upcoming Deadlines, and Recent Activities */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Today's Tasks */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Today&apos;s Tasks
            </h2>
            <Link to="/tasks" className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
              View All
            </Link>
          </div>

          {todaysTasks.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No tasks scheduled for today.
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Task
              </button>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {todaysTasks.map((task) => {
                const isDone = task.status === 'Completed';
                return (
                  <li key={task.id} className="flex items-start justify-between gap-3 py-3.5">
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleToggleTaskComplete(task)}
                        aria-label={isDone ? 'Mark as pending' : 'Mark as completed'}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                          isDone
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 bg-white hover:border-blue-600 dark:border-slate-600 dark:bg-slate-950'
                        }`}
                      >
                        {isDone && <Check className="h-3.5 w-3.5" />}
                      </button>
                      <div className="min-w-0">
                        <p
                          className={`truncate text-sm font-medium ${
                            isDone
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {task.category} · {task.priority} Priority · {task.status}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0 dark:text-slate-400">
                      {formatDisplayDate(task.dueDate)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Upcoming Deadlines */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Upcoming Deadlines
            </h2>
            <Link to="/calendar" className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Calendar
            </Link>
          </div>

          {deadlines.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
              No pending deadlines right now.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {deadlines.slice(0, 6).map((item) => (
                <li key={`${item.kind}-${item.id}`} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {item.kind === 'assignment' ? 'Assignment' : 'Task'} · {item.subtitle} · {item.priority}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`font-mono text-xs font-medium tabular-nums ${
                        item.isOverdue
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {formatDisplayDate(item.dueDate)}
                    </p>
                    {item.isOverdue && (
                      <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                        Overdue
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Activities */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-3 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Recent Activity
          </h2>

          {activities.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
              Your recent task and assignment updates will appear here.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {activities.slice(0, 6).map((act) => (
                <li key={act.id} className="py-3">
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    <span className="capitalize">{act.entityType}</span> {act.action}:{' '}
                    <span className="font-semibold">{act.entityTitle}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {formatRelativeTime(act.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <TaskModal
        open={modalOpen}
        editingTask={null}
        onClose={() => setModalOpen(false)}
        onSubmit={handleQuickCreateTask}
      />
    </div>
  );
}
