import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import {
  createAssignmentForUser,
  createNotificationForUser,
  deleteAssignmentForUser,
  findAssignmentByIdForUser,
  listAssignmentsByUser,
  logActivityForUser,
  updateAssignmentForUser,
} from '../services/store.ts';
import {
  ASSIGNMENT_STATUSES,
  isNonEmptyString,
  isOneOf,
  isValidIsoDateString,
  PRIORITY_LEVELS,
  sanitizeString,
} from '../utils/validation.ts';

const PRIORITY_WEIGHT: Record<string, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export async function createAssignment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const body = req.body ?? {};
    const title = sanitizeString(body.title, 140);
    const subject = sanitizeString(body.subject, 100);
    const description = sanitizeString(body.description, 2000);
    const assignedDate = typeof body.assignedDate === 'string' ? body.assignedDate.trim() : '';
    const deadline = typeof body.deadline === 'string' ? body.deadline.trim() : '';
    const priority = body.priority ?? 'Medium';
    const status = body.status ?? 'Not Started';

    if (!isNonEmptyString(title, 1, 140)) {
      res.status(400).json({ message: 'Assignment title is required.' });
      return;
    }
    if (!isNonEmptyString(subject, 1, 100)) {
      res.status(400).json({ message: 'Subject name is required.' });
      return;
    }
    if (!isValidIsoDateString(assignedDate) || !isValidIsoDateString(deadline)) {
      res.status(400).json({ message: 'Valid assigned date and submission deadline (YYYY-MM-DD) are required.' });
      return;
    }
    if (deadline < assignedDate) {
      res.status(400).json({ message: 'Submission deadline cannot be earlier than assigned date.' });
      return;
    }
    if (!isOneOf(priority, PRIORITY_LEVELS)) {
      res.status(400).json({ message: 'Invalid priority level.' });
      return;
    }
    if (!isOneOf(status, ASSIGNMENT_STATUSES)) {
      res.status(400).json({ message: 'Invalid assignment status.' });
      return;
    }

    const assignment = await createAssignmentForUser(userId, {
      title,
      subject,
      description,
      assignedDate,
      deadline,
      priority,
      status,
    });

    await logActivityForUser(
      userId,
      status === 'Submitted' ? 'submitted' : 'created',
      'assignment',
      `${assignment.subject}: ${assignment.title}`
    );
    await createNotificationForUser(userId, {
      message: `Assignment "${assignment.title}" (${assignment.subject}) added.`,
      type: 'success',
    });

    res.status(201).json({ message: 'Assignment created successfully.', assignment });
  } catch (err) {
    next(err);
  }
}

export async function getAssignments(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    let assignments = await listAssignmentsByUser(userId);

    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const subject = typeof req.query.subject === 'string' ? req.query.subject.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const priority = typeof req.query.priority === 'string' ? req.query.priority.trim() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'deadline';

    if (search) {
      assignments = assignments.filter(
        (a) =>
          a.title.toLowerCase().includes(search) ||
          a.subject.toLowerCase().includes(search) ||
          a.description.toLowerCase().includes(search)
      );
    }
    if (subject && subject !== 'All') {
      assignments = assignments.filter((a) => a.subject.toLowerCase() === subject.toLowerCase());
    }
    if (status && status !== 'All') {
      assignments = assignments.filter((a) => a.status === status);
    }
    if (priority && priority !== 'All') {
      assignments = assignments.filter((a) => a.priority === priority);
    }

    assignments.sort((a, b) => {
      if (sort === 'newest') {
        return b.createdAt.localeCompare(a.createdAt);
      }
      if (sort === 'oldest') {
        return a.createdAt.localeCompare(b.createdAt);
      }
      if (sort === 'priority') {
        return (PRIORITY_WEIGHT[b.priority] ?? 0) - (PRIORITY_WEIGHT[a.priority] ?? 0);
      }
      return a.deadline.localeCompare(b.deadline);
    });

    res.json({ assignments });
  } catch (err) {
    next(err);
  }
}

export async function getAssignmentById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const id = String(req.params.id ?? '');
    const assignment = await findAssignmentByIdForUser(id, userId);
    if (!assignment) {
      res.status(404).json({ message: 'Assignment not found.' });
      return;
    }
    res.json({ assignment });
  } catch (err) {
    next(err);
  }
}

export async function updateAssignment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const id = String(req.params.id ?? '');
    const existing = await findAssignmentByIdForUser(id, userId);
    if (!existing) {
      res.status(404).json({ message: 'Assignment not found.' });
      return;
    }

    const body = req.body ?? {};
    const title = body.title !== undefined ? sanitizeString(body.title, 140) : existing.title;
    const subject = body.subject !== undefined ? sanitizeString(body.subject, 100) : existing.subject;
    const description = body.description !== undefined ? sanitizeString(body.description, 2000) : existing.description;
    const assignedDate = body.assignedDate !== undefined ? String(body.assignedDate).trim() : existing.assignedDate;
    const deadline = body.deadline !== undefined ? String(body.deadline).trim() : existing.deadline;
    const priority = body.priority !== undefined ? body.priority : existing.priority;
    const status = body.status !== undefined ? body.status : existing.status;

    if (!isNonEmptyString(title, 1, 140) || !isNonEmptyString(subject, 1, 100)) {
      res.status(400).json({ message: 'Assignment title and subject are required.' });
      return;
    }
    if (!isValidIsoDateString(assignedDate) || !isValidIsoDateString(deadline)) {
      res.status(400).json({ message: 'Valid assigned date and deadline are required.' });
      return;
    }
    if (deadline < assignedDate) {
      res.status(400).json({ message: 'Deadline cannot be earlier than assigned date.' });
      return;
    }
    if (!isOneOf(priority, PRIORITY_LEVELS) || !isOneOf(status, ASSIGNMENT_STATUSES)) {
      res.status(400).json({ message: 'Invalid priority or status.' });
      return;
    }

    const updated = await updateAssignmentForUser(id, userId, {
      title,
      subject,
      description,
      assignedDate,
      deadline,
      priority,
      status,
    });

    if (!updated) {
      res.status(404).json({ message: 'Assignment not found.' });
      return;
    }

    const becameSubmitted = existing.status !== 'Submitted' && updated.status === 'Submitted';
    await logActivityForUser(
      userId,
      becameSubmitted ? 'submitted' : 'updated',
      'assignment',
      `${updated.subject}: ${updated.title}`
    );
    await createNotificationForUser(userId, {
      message: becameSubmitted
        ? `Assignment "${updated.title}" marked as submitted.`
        : `Assignment "${updated.title}" updated successfully.`,
      type: 'success',
    });

    res.json({ message: 'Assignment updated successfully.', assignment: updated });
  } catch (err) {
    next(err);
  }
}

export async function updateAssignmentStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const id = String(req.params.id ?? '');
    const status = req.body?.status;

    if (!isOneOf(status, ASSIGNMENT_STATUSES)) {
      res.status(400).json({ message: 'Invalid assignment status.' });
      return;
    }

    const existing = await findAssignmentByIdForUser(id, userId);
    if (!existing) {
      res.status(404).json({ message: 'Assignment not found.' });
      return;
    }

    const updated = await updateAssignmentForUser(id, userId, { status });
    if (!updated) {
      res.status(404).json({ message: 'Assignment not found.' });
      return;
    }

    await logActivityForUser(
      userId,
      status === 'Submitted' ? 'submitted' : 'updated',
      'assignment',
      `${updated.subject}: ${updated.title}`
    );
    await createNotificationForUser(userId, {
      message:
        status === 'Submitted'
          ? `Assignment "${updated.title}" submitted.`
          : `Assignment "${updated.title}" moved to ${status}.`,
      type: status === 'Submitted' ? 'success' : 'info',
    });

    res.json({ message: `Assignment status updated to ${status}.`, assignment: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteAssignment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const id = String(req.params.id ?? '');
    const deleted = await deleteAssignmentForUser(id, userId);
    if (!deleted) {
      res.status(404).json({ message: 'Assignment not found.' });
      return;
    }

    await logActivityForUser(userId, 'deleted', 'assignment', `${deleted.subject}: ${deleted.title}`);
    res.json({ message: 'Assignment deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
