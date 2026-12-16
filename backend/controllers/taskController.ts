import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import {
  createNotificationForUser,
  createTaskForUser,
  deleteTaskForUser,
  findTaskByIdForUser,
  listTasksByUser,
  logActivityForUser,
  updateTaskForUser,
} from '../services/store.ts';
import {
  isNonEmptyString,
  isOneOf,
  isValidIsoDateString,
  PRIORITY_LEVELS,
  sanitizeString,
  TASK_CATEGORIES,
  TASK_STATUSES,
} from '../utils/validation.ts';

const PRIORITY_WEIGHT: Record<string, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export async function createTask(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const body = req.body ?? {};
    const title = sanitizeString(body.title, 140);
    const description = sanitizeString(body.description, 2000);
    const category = body.category;
    const priority = body.priority ?? 'Medium';
    const startDate = typeof body.startDate === 'string' ? body.startDate.trim() : '';
    const dueDate = typeof body.dueDate === 'string' ? body.dueDate.trim() : '';
    const status = body.status ?? 'Pending';
    const notes = sanitizeString(body.notes, 2000);

    if (!isNonEmptyString(title, 1, 140)) {
      res.status(400).json({ message: 'Task title is required.' });
      return;
    }
    if (!isOneOf(category, TASK_CATEGORIES)) {
      res.status(400).json({ message: 'Please select a valid task category.' });
      return;
    }
    if (!isOneOf(priority, PRIORITY_LEVELS)) {
      res.status(400).json({ message: 'Please select a valid priority level.' });
      return;
    }
    if (!isOneOf(status, TASK_STATUSES)) {
      res.status(400).json({ message: 'Please select a valid task status.' });
      return;
    }
    if (!isValidIsoDateString(startDate) || !isValidIsoDateString(dueDate)) {
      res.status(400).json({ message: 'Valid start date and due date (YYYY-MM-DD) are required.' });
      return;
    }
    if (dueDate < startDate) {
      res.status(400).json({ message: 'Due date cannot be earlier than start date.' });
      return;
    }

    const task = await createTaskForUser(userId, {
      title,
      description,
      category,
      priority,
      startDate,
      dueDate,
      status,
      notes,
    });

    await logActivityForUser(userId, status === 'Completed' ? 'completed' : 'created', 'task', task.title);
    await createNotificationForUser(userId, {
      message: `Task "${task.title}" created successfully.`,
      type: 'success',
    });

    res.status(201).json({ message: 'Task created successfully.', task });
  } catch (err) {
    next(err);
  }
}

export async function getTasks(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    let tasks = await listTasksByUser(userId);

    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const priority = typeof req.query.priority === 'string' ? req.query.priority.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const dueDate = typeof req.query.dueDate === 'string' ? req.query.dueDate.trim() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'newest';

    if (search) {
      tasks = tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(search) ||
          t.description.toLowerCase().includes(search) ||
          t.notes.toLowerCase().includes(search)
      );
    }
    if (category && category !== 'All') {
      tasks = tasks.filter((t) => t.category === category);
    }
    if (priority && priority !== 'All') {
      tasks = tasks.filter((t) => t.priority === priority);
    }
    if (status && status !== 'All') {
      tasks = tasks.filter((t) => t.status === status);
    }
    if (dueDate) {
      tasks = tasks.filter((t) => t.dueDate === dueDate);
    }

    tasks.sort((a, b) => {
      if (sort === 'oldest') {
        return a.createdAt.localeCompare(b.createdAt);
      }
      if (sort === 'deadline') {
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (sort === 'priority') {
        return (PRIORITY_WEIGHT[b.priority] ?? 0) - (PRIORITY_WEIGHT[a.priority] ?? 0);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });

    res.json({ tasks });
  } catch (err) {
    next(err);
  }
}

export async function getTaskById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const taskId = String(req.params.id ?? '');
    const task = await findTaskByIdForUser(taskId, userId);
    if (!task) {
      res.status(404).json({ message: 'Task not found.' });
      return;
    }
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const taskId = String(req.params.id ?? '');
    const existing = await findTaskByIdForUser(taskId, userId);
    if (!existing) {
      res.status(404).json({ message: 'Task not found.' });
      return;
    }

    const body = req.body ?? {};
    const title = body.title !== undefined ? sanitizeString(body.title, 140) : existing.title;
    const description = body.description !== undefined ? sanitizeString(body.description, 2000) : existing.description;
    const category = body.category !== undefined ? body.category : existing.category;
    const priority = body.priority !== undefined ? body.priority : existing.priority;
    const startDate = body.startDate !== undefined ? String(body.startDate).trim() : existing.startDate;
    const dueDate = body.dueDate !== undefined ? String(body.dueDate).trim() : existing.dueDate;
    const status = body.status !== undefined ? body.status : existing.status;
    const notes = body.notes !== undefined ? sanitizeString(body.notes, 2000) : existing.notes;

    if (!isNonEmptyString(title, 1, 140)) {
      res.status(400).json({ message: 'Task title is required.' });
      return;
    }
    if (!isOneOf(category, TASK_CATEGORIES)) {
      res.status(400).json({ message: 'Invalid task category.' });
      return;
    }
    if (!isOneOf(priority, PRIORITY_LEVELS)) {
      res.status(400).json({ message: 'Invalid priority level.' });
      return;
    }
    if (!isOneOf(status, TASK_STATUSES)) {
      res.status(400).json({ message: 'Invalid task status.' });
      return;
    }
    if (!isValidIsoDateString(startDate) || !isValidIsoDateString(dueDate)) {
      res.status(400).json({ message: 'Valid start and due dates are required.' });
      return;
    }
    if (dueDate < startDate) {
      res.status(400).json({ message: 'Due date cannot be earlier than start date.' });
      return;
    }

    const updated = await updateTaskForUser(taskId, userId, {
      title,
      description,
      category,
      priority,
      startDate,
      dueDate,
      status,
      notes,
    });

    if (!updated) {
      res.status(404).json({ message: 'Task not found.' });
      return;
    }

    const becameCompleted = existing.status !== 'Completed' && updated.status === 'Completed';
    await logActivityForUser(userId, becameCompleted ? 'completed' : 'updated', 'task', updated.title);
    await createNotificationForUser(userId, {
      message: becameCompleted
        ? `Task "${updated.title}" marked as completed.`
        : `Task "${updated.title}" updated successfully.`,
      type: 'success',
    });

    res.json({ message: 'Task updated successfully.', task: updated });
  } catch (err) {
    next(err);
  }
}

export async function updateTaskStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const taskId = String(req.params.id ?? '');
    const status = req.body?.status;

    if (!isOneOf(status, TASK_STATUSES)) {
      res.status(400).json({ message: 'Please provide a valid task status (Pending, In Progress, Completed).' });
      return;
    }

    const existing = await findTaskByIdForUser(taskId, userId);
    if (!existing) {
      res.status(404).json({ message: 'Task not found.' });
      return;
    }

    const updated = await updateTaskForUser(taskId, userId, { status });
    if (!updated) {
      res.status(404).json({ message: 'Task not found.' });
      return;
    }

    const action = status === 'Completed' ? 'completed' : 'updated';
    await logActivityForUser(userId, action, 'task', updated.title);
    await createNotificationForUser(userId, {
      message:
        status === 'Completed'
          ? `Task "${updated.title}" completed.`
          : `Task "${updated.title}" moved to ${status}.`,
      type: status === 'Completed' ? 'success' : 'info',
    });

    res.json({ message: `Task status updated to ${status}.`, task: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const taskId = String(req.params.id ?? '');
    const deleted = await deleteTaskForUser(taskId, userId);
    if (!deleted) {
      res.status(404).json({ message: 'Task not found.' });
      return;
    }

    await logActivityForUser(userId, 'deleted', 'task', deleted.title);
    res.json({ message: 'Task deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
