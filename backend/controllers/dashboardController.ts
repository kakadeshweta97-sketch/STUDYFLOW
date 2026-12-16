import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import {
  listActivitiesByUser,
  listAssignmentsByUser,
  listTasksByUser,
} from '../services/store.ts';
import { getTodayIsoDate, TASK_CATEGORIES } from '../utils/validation.ts';

function addDaysIso(baseIso: string, deltaDays: number): string {
  const date = new Date(`${baseIso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + deltaDays);
  return date.toISOString().slice(0, 10);
}

function formatShortDay(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  return d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

export async function getStats(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const [tasks, assignments] = await Promise.all([
      listTasksByUser(userId),
      listAssignmentsByUser(userId),
    ]);

    const today = getTodayIsoDate();

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
    const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
    const pendingOnlyTasks = tasks.filter((t) => t.status === 'Pending').length;
    const pendingTasks = tasks.filter((t) => t.status !== 'Completed').length;
    const overdueTasks = tasks.filter((t) => t.status !== 'Completed' && t.dueDate < today).length;
    const todaysTasksList = tasks.filter((t) => t.dueDate === today);
    const todaysTasks = todaysTasksList.length;

    const completionPercentage =
      totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    // Daily completion rate (tasks due today or completed today)
    const completedTodayCount = tasks.filter(
      (t) => t.status === 'Completed' && (t.dueDate === today || (t.completedAt && t.completedAt.slice(0, 10) === today))
    ).length;
    const dailyDenominator = Math.max(todaysTasks, completedTodayCount);
    const dailyCompletionRate =
      dailyDenominator === 0 ? 0 : Math.round((completedTodayCount / dailyDenominator) * 100);

    // Daily productivity (last 7 days)
    const dailyProductivity = Array.from({ length: 7 }, (_, index) => {
      const offset = index - 6;
      const dateIso = addDaysIso(today, offset);
      const completed = tasks.filter(
        (t) =>
          t.status === 'Completed' &&
          ((t.completedAt && t.completedAt.slice(0, 10) === dateIso) || (!t.completedAt && t.dueDate === dateIso))
      ).length;
      const due = tasks.filter((t) => t.dueDate === dateIso).length;
      const created = tasks.filter((t) => t.createdAt.slice(0, 10) === dateIso).length;
      return {
        date: dateIso,
        label: formatShortDay(dateIso),
        completed,
        due,
        created,
      };
    });

    // Weekly productivity (last 4 weeks)
    const weeklyProductivity = Array.from({ length: 4 }, (_, index) => {
      const weeksAgo = 3 - index;
      const startIso = addDaysIso(today, -(weeksAgo * 7 + 6));
      const endIso = addDaysIso(today, -(weeksAgo * 7));

      const weekTasks = tasks.filter((t) => t.dueDate >= startIso && t.dueDate <= endIso);
      const weekCompleted = weekTasks.filter((t) => t.status === 'Completed').length;
      const weekPending = weekTasks.length - weekCompleted;
      return {
        week: weeksAgo === 0 ? 'This Week' : `${weeksAgo}w ago`,
        completed: weekCompleted,
        pending: weekPending,
        total: weekTasks.length,
      };
    });

    const weekStartIso = addDaysIso(today, -6);
    const weekTasks = tasks.filter((t) => t.dueDate >= weekStartIso && t.dueDate <= today);
    const weekCompletedCount = weekTasks.filter((t) => t.status === 'Completed').length;
    const weeklyProductivityRate =
      weekTasks.length === 0 ? 0 : Math.round((weekCompletedCount / weekTasks.length) * 100);

    const monthStartIso = `${today.slice(0, 7)}-01`;
    const monthTasks = tasks.filter((t) => t.dueDate >= monthStartIso);
    const monthCompletedCount = monthTasks.filter((t) => t.status === 'Completed').length;
    const monthlyProductivityRate =
      monthTasks.length === 0 ? 0 : Math.round((monthCompletedCount / monthTasks.length) * 100);

    // Monthly productivity (last 4 months)
    const now = new Date(`${today}T00:00:00Z`);
    const monthlyProductivity = Array.from({ length: 4 }, (_, idx) => {
      const offset = idx - 3;
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1));
      const ym = d.toISOString().slice(0, 7);
      const label = d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
      const items = tasks.filter((t) => t.dueDate.startsWith(ym));
      const completed = items.filter((t) => t.status === 'Completed').length;
      return {
        month: label,
        completed,
        pending: items.length - completed,
      };
    });

    // Category distribution
    const categoryDistribution = TASK_CATEGORIES.map((category) => {
      const count = tasks.filter((t) => t.category === category).length;
      const completed = tasks.filter((t) => t.category === category && t.status === 'Completed').length;
      return { category, count, completed };
    }).filter((entry) => entry.count > 0);

    // Assignment summary
    const totalAssignments = assignments.length;
    const submittedAssignments = assignments.filter((a) => a.status === 'Submitted').length;
    const pendingAssignments = assignments.filter((a) => a.status !== 'Submitted').length;
    const overdueAssignments = assignments.filter((a) => a.status !== 'Submitted' && a.deadline < today).length;

    res.json({
      stats: {
        totalTasks,
        pendingTasks,
        pendingOnlyTasks,
        inProgressTasks,
        completedTasks,
        overdueTasks,
        todaysTasks,
        completionPercentage,
        dailyCompletionRate,
        weeklyProductivityRate,
        monthlyProductivityRate,
        totalAssignments,
        submittedAssignments,
        pendingAssignments,
        overdueAssignments,
      },
      todaysTasksList,
      charts: {
        dailyProductivity,
        weeklyProductivity,
        monthlyProductivity,
        categoryDistribution,
        statusDistribution: [
          { name: 'Completed', value: completedTasks },
          { name: 'In Progress', value: inProgressTasks },
          { name: 'Pending', value: pendingOnlyTasks },
        ],
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getRecentActivities(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const activities = await listActivitiesByUser(req.user!.id, 12);
    res.json({ activities });
  } catch (err) {
    next(err);
  }
}

export async function getUpcomingDeadlines(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const today = getTodayIsoDate();
    const [tasks, assignments] = await Promise.all([
      listTasksByUser(userId),
      listAssignmentsByUser(userId),
    ]);

    const taskItems = tasks
      .filter((t) => t.status !== 'Completed')
      .map((t) => ({
        id: t.id,
        kind: 'task' as const,
        title: t.title,
        subtitle: t.category,
        dueDate: t.dueDate,
        priority: t.priority,
        status: t.status,
        isOverdue: t.dueDate < today,
      }));

    const assignmentItems = assignments
      .filter((a) => a.status !== 'Submitted')
      .map((a) => ({
        id: a.id,
        kind: 'assignment' as const,
        title: a.title,
        subtitle: a.subject,
        dueDate: a.deadline,
        priority: a.priority,
        status: a.status,
        isOverdue: a.deadline < today,
      }));

    const deadlines = [...taskItems, ...assignmentItems]
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 10);

    res.json({ deadlines });
  } catch (err) {
    next(err);
  }
}
