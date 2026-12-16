import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import {
  createNotificationForUser,
  deleteNotificationForUser,
  listAssignmentsByUser,
  listNotificationsByUser,
  listTasksByUser,
  markAllNotificationsReadForUser,
  markNotificationReadForUser,
} from '../services/store.ts';
import { getTodayIsoDate } from '../utils/validation.ts';

function addDaysIso(baseIso: string, days: number): string {
  const date = new Date(`${baseIso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

async function syncDeadlineNotifications(userId: string, enabled: boolean): Promise<void> {
  if (!enabled) return;

  const today = getTodayIsoDate();
  const soonLimit = addDaysIso(today, 2);

  const [tasks, assignments] = await Promise.all([
    listTasksByUser(userId),
    listAssignmentsByUser(userId),
  ]);

  for (const task of tasks) {
    if (task.status === 'Completed') continue;
    if (task.dueDate < today) {
      await createNotificationForUser(userId, {
        message: `Overdue task: "${task.title}" was due on ${task.dueDate}.`,
        type: 'danger',
        dedupeKey: `overdue:task:${task.id}:${today}`,
      });
    } else if (task.dueDate <= soonLimit) {
      await createNotificationForUser(userId, {
        message:
          task.dueDate === today
            ? `Due today: Task "${task.title}".`
            : `Upcoming task deadline: "${task.title}" is due on ${task.dueDate}.`,
        type: 'warning',
        dedupeKey: `upcoming:task:${task.id}:${today}`,
      });
    }
  }

  for (const assignment of assignments) {
    if (assignment.status === 'Submitted') continue;
    if (assignment.deadline < today) {
      await createNotificationForUser(userId, {
        message: `Overdue assignment: "${assignment.title}" (${assignment.subject}) was due ${assignment.deadline}.`,
        type: 'danger',
        dedupeKey: `overdue:assignment:${assignment.id}:${today}`,
      });
    } else if (assignment.deadline <= soonLimit) {
      await createNotificationForUser(userId, {
        message:
          assignment.deadline === today
            ? `Submission due today: "${assignment.title}" (${assignment.subject}).`
            : `Upcoming assignment deadline: "${assignment.title}" (${assignment.subject}) due ${assignment.deadline}.`,
        type: 'warning',
        dedupeKey: `upcoming:assignment:${assignment.id}:${today}`,
      });
    }
  }
}

export async function getNotifications(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = req.user!;
    await syncDeadlineNotifications(user.id, user.deadlineReminders);
    const notifications = await listNotificationsByUser(user.id, 30);
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    res.json({ notifications, unreadCount });
  } catch (err) {
    next(err);
  }
}

export async function markNotificationRead(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = String(req.params.id ?? '');
    const updated = await markNotificationReadForUser(id, req.user!.id);
    if (!updated) {
      res.status(404).json({ message: 'Notification not found.' });
      return;
    }
    res.json({ message: 'Notification marked as read.' });
  } catch (err) {
    next(err);
  }
}

export async function markAllRead(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await markAllNotificationsReadForUser(req.user!.id);
    res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    next(err);
  }
}

export async function deleteNotification(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = String(req.params.id ?? '');
    const deleted = await deleteNotificationForUser(id, req.user!.id);
    if (!deleted) {
      res.status(404).json({ message: 'Notification not found.' });
      return;
    }
    res.json({ message: 'Notification removed.' });
  } catch (err) {
    next(err);
  }
}
