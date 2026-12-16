import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { getDbMode, getSqliteDb } from '../config/db.ts';
import { UserModel, type StudentType } from '../models/User.ts';
import { TaskModel, type TaskCategory, type PriorityLevel, type TaskStatus } from '../models/Task.ts';
import { AssignmentModel, type AssignmentStatus } from '../models/Assignment.ts';
import { NotificationModel, type NotificationType } from '../models/Notification.ts';
import { ActivityModel, type ActivityAction, type ActivityEntityType } from '../models/Activity.ts';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  studentType: StudentType;
  theme: 'light' | 'dark';
  deadlineReminders: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  studentType: StudentType;
  theme: 'light' | 'dark';
  deadlineReminders: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskRecord {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: PriorityLevel;
  startDate: string;
  dueDate: string;
  status: TaskStatus;
  notes: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentRecord {
  id: string;
  userId: string;
  title: string;
  subject: string;
  description: string;
  assignedDate: string;
  deadline: string;
  priority: PriorityLevel;
  status: AssignmentStatus;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  message: string;
  type: NotificationType;
  dedupeKey: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface ActivityRecord {
  id: string;
  userId: string;
  action: ActivityAction;
  entityType: ActivityEntityType;
  entityTitle: string;
  createdAt: string;
}

function generateId(): string {
  return crypto.randomBytes(12).toString('hex');
}

export function toSafeUser(user: UserRecord): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    studentType: user.studentType,
    theme: user.theme,
    deadlineReminders: user.deadlineReminders,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function normalizeStudentType(val: unknown): StudentType {
  if (val === 'School Student' || val === 'College Student' || val === 'Other') {
    return val;
  }
  return 'College Student';
}

function mapMongoUser(doc: Record<string, unknown>): UserRecord {
  return {
    id: String(doc._id),
    name: String(doc.name),
    email: String(doc.email),
    password: String(doc.password),
    studentType: normalizeStudentType(doc.studentType),
    theme: doc.theme === 'dark' ? 'dark' : 'light',
    deadlineReminders: Boolean(doc.deadlineReminders ?? true),
    createdAt: new Date(doc.createdAt as string | Date).toISOString(),
    updatedAt: new Date(doc.updatedAt as string | Date).toISOString(),
  };
}

function mapSqliteUser(row: Record<string, unknown>): UserRecord {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    password: String(row.password),
    studentType: normalizeStudentType(row.studentType),
    theme: row.theme === 'dark' ? 'dark' : 'light',
    deadlineReminders: Number(row.deadlineReminders) === 1,
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt),
  };
}

function mapMongoTask(doc: Record<string, unknown>): TaskRecord {
  return {
    id: String(doc._id),
    userId: String(doc.userId),
    title: String(doc.title),
    description: String(doc.description ?? ''),
    category: doc.category as TaskCategory,
    priority: doc.priority as PriorityLevel,
    startDate: String(doc.startDate),
    dueDate: String(doc.dueDate),
    status: doc.status as TaskStatus,
    notes: String(doc.notes ?? ''),
    completedAt: doc.completedAt ? new Date(doc.completedAt as string | Date).toISOString() : null,
    createdAt: new Date(doc.createdAt as string | Date).toISOString(),
    updatedAt: new Date(doc.updatedAt as string | Date).toISOString(),
  };
}

function mapSqliteTask(row: Record<string, unknown>): TaskRecord {
  return {
    id: String(row.id),
    userId: String(row.userId),
    title: String(row.title),
    description: String(row.description ?? ''),
    category: row.category as TaskCategory,
    priority: row.priority as PriorityLevel,
    startDate: String(row.startDate),
    dueDate: String(row.dueDate),
    status: row.status as TaskStatus,
    notes: String(row.notes ?? ''),
    completedAt: row.completedAt ? String(row.completedAt) : null,
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt),
  };
}

function mapMongoAssignment(doc: Record<string, unknown>): AssignmentRecord {
  return {
    id: String(doc._id),
    userId: String(doc.userId),
    title: String(doc.title),
    subject: String(doc.subject),
    description: String(doc.description ?? ''),
    assignedDate: String(doc.assignedDate),
    deadline: String(doc.deadline),
    priority: doc.priority as PriorityLevel,
    status: doc.status as AssignmentStatus,
    submittedAt: doc.submittedAt ? new Date(doc.submittedAt as string | Date).toISOString() : null,
    createdAt: new Date(doc.createdAt as string | Date).toISOString(),
    updatedAt: new Date(doc.updatedAt as string | Date).toISOString(),
  };
}

function mapSqliteAssignment(row: Record<string, unknown>): AssignmentRecord {
  return {
    id: String(row.id),
    userId: String(row.userId),
    title: String(row.title),
    subject: String(row.subject),
    description: String(row.description ?? ''),
    assignedDate: String(row.assignedDate),
    deadline: String(row.deadline),
    priority: row.priority as PriorityLevel,
    status: row.status as AssignmentStatus,
    submittedAt: row.submittedAt ? String(row.submittedAt) : null,
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt),
  };
}

function mapMongoNotification(doc: Record<string, unknown>): NotificationRecord {
  return {
    id: String(doc._id),
    userId: String(doc.userId),
    message: String(doc.message),
    type: doc.type as NotificationType,
    dedupeKey: doc.dedupeKey ? String(doc.dedupeKey) : null,
    isRead: Boolean(doc.isRead),
    createdAt: new Date(doc.createdAt as string | Date).toISOString(),
  };
}

function mapSqliteNotification(row: Record<string, unknown>): NotificationRecord {
  return {
    id: String(row.id),
    userId: String(row.userId),
    message: String(row.message),
    type: row.type as NotificationType,
    dedupeKey: row.dedupeKey ? String(row.dedupeKey) : null,
    isRead: Number(row.isRead) === 1,
    createdAt: String(row.createdAt),
  };
}

function mapMongoActivity(doc: Record<string, unknown>): ActivityRecord {
  return {
    id: String(doc._id),
    userId: String(doc.userId),
    action: doc.action as ActivityAction,
    entityType: doc.entityType as ActivityEntityType,
    entityTitle: String(doc.entityTitle),
    createdAt: new Date(doc.createdAt as string | Date).toISOString(),
  };
}

function mapSqliteActivity(row: Record<string, unknown>): ActivityRecord {
  return {
    id: String(row.id),
    userId: String(row.userId),
    action: row.action as ActivityAction,
    entityType: row.entityType as ActivityEntityType,
    entityTitle: String(row.entityTitle),
    createdAt: String(row.createdAt),
  };
}

function isValidIdForCurrentDb(id: string): boolean {
  if (!id || typeof id !== 'string') return false;
  if (getDbMode() === 'mongodb') {
    return mongoose.isValidObjectId(id);
  }
  return /^[a-f0-9]{24}$/i.test(id);
}

// ---------------- USERS ----------------

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const normalized = email.trim().toLowerCase();
  if (getDbMode() === 'mongodb') {
    const doc = await UserModel.findOne({ email: normalized }).lean();
    return doc ? mapMongoUser(doc as Record<string, unknown>) : null;
  }
  const db = getSqliteDb();
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(normalized) as Record<string, unknown> | undefined;
  return row ? mapSqliteUser(row) : null;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  if (!isValidIdForCurrentDb(id)) return null;
  if (getDbMode() === 'mongodb') {
    const doc = await UserModel.findById(id).lean();
    return doc ? mapMongoUser(doc as Record<string, unknown>) : null;
  }
  const db = getSqliteDb();
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  return row ? mapSqliteUser(row) : null;
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
  studentType: StudentType;
}): Promise<UserRecord> {
  const normalizedEmail = input.email.trim().toLowerCase();
  if (getDbMode() === 'mongodb') {
    const doc = await UserModel.create({
      name: input.name.trim(),
      email: normalizedEmail,
      password: input.password,
      studentType: input.studentType,
      theme: 'light',
      deadlineReminders: true,
    });
    return mapMongoUser(doc.toObject() as Record<string, unknown>);
  }
  const db = getSqliteDb();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO users (id, name, email, password, studentType, theme, deadlineReminders, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, input.name.trim(), normalizedEmail, input.password, input.studentType, 'light', 1, now, now);
  return {
    id,
    name: input.name.trim(),
    email: normalizedEmail,
    password: input.password,
    studentType: input.studentType,
    theme: 'light',
    deadlineReminders: true,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateUserProfile(
  userId: string,
  updates: {
    name?: string;
    studentType?: StudentType;
    theme?: 'light' | 'dark';
    deadlineReminders?: boolean;
  }
): Promise<UserRecord | null> {
  if (!isValidIdForCurrentDb(userId)) return null;
  if (getDbMode() === 'mongodb') {
    const doc = await UserModel.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();
    return doc ? mapMongoUser(doc as Record<string, unknown>) : null;
  }
  const existing = await findUserById(userId);
  if (!existing) return null;

  const nextName = updates.name !== undefined ? updates.name.trim() : existing.name;
  const nextStudentType = updates.studentType ?? existing.studentType;
  const nextTheme = updates.theme ?? existing.theme;
  const nextReminders = updates.deadlineReminders !== undefined ? updates.deadlineReminders : existing.deadlineReminders;
  const now = new Date().toISOString();

  const db = getSqliteDb();
  db.prepare(
    `UPDATE users SET name = ?, studentType = ?, theme = ?, deadlineReminders = ?, updatedAt = ? WHERE id = ?`
  ).run(nextName, nextStudentType, nextTheme, nextReminders ? 1 : 0, now, userId);

  return {
    ...existing,
    name: nextName,
    studentType: nextStudentType,
    theme: nextTheme,
    deadlineReminders: nextReminders,
    updatedAt: now,
  };
}

export async function updateUserPassword(userId: string, hashedPassword: string): Promise<boolean> {
  if (!isValidIdForCurrentDb(userId)) return false;
  if (getDbMode() === 'mongodb') {
    const res = await UserModel.findByIdAndUpdate(userId, { $set: { password: hashedPassword } });
    return Boolean(res);
  }
  const db = getSqliteDb();
  const now = new Date().toISOString();
  const result = db.prepare(`UPDATE users SET password = ?, updatedAt = ? WHERE id = ?`).run(hashedPassword, now, userId);
  return result.changes > 0;
}

// ---------------- TASKS ----------------

export async function listTasksByUser(userId: string): Promise<TaskRecord[]> {
  if (getDbMode() === 'mongodb') {
    const docs = await TaskModel.find({ userId }).sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapMongoTask(d as Record<string, unknown>));
  }
  const db = getSqliteDb();
  const rows = db.prepare(`SELECT * FROM tasks WHERE userId = ? ORDER BY createdAt DESC`).all(userId) as Record<string, unknown>[];
  return rows.map(mapSqliteTask);
}

export async function findTaskByIdForUser(id: string, userId: string): Promise<TaskRecord | null> {
  if (!isValidIdForCurrentDb(id)) return null;
  if (getDbMode() === 'mongodb') {
    const doc = await TaskModel.findOne({ _id: id, userId }).lean();
    return doc ? mapMongoTask(doc as Record<string, unknown>) : null;
  }
  const db = getSqliteDb();
  const row = db.prepare(`SELECT * FROM tasks WHERE id = ? AND userId = ?`).get(id, userId) as Record<string, unknown> | undefined;
  return row ? mapSqliteTask(row) : null;
}

export async function createTaskForUser(
  userId: string,
  input: {
    title: string;
    description: string;
    category: TaskCategory;
    priority: PriorityLevel;
    startDate: string;
    dueDate: string;
    status: TaskStatus;
    notes: string;
  }
): Promise<TaskRecord> {
  const completedAt = input.status === 'Completed' ? new Date().toISOString() : null;
  if (getDbMode() === 'mongodb') {
    const doc = await TaskModel.create({
      userId,
      ...input,
      completedAt: completedAt ? new Date(completedAt) : null,
    });
    return mapMongoTask(doc.toObject() as Record<string, unknown>);
  }
  const db = getSqliteDb();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO tasks (id, userId, title, description, category, priority, startDate, dueDate, status, notes, completedAt, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    userId,
    input.title,
    input.description,
    input.category,
    input.priority,
    input.startDate,
    input.dueDate,
    input.status,
    input.notes,
    completedAt,
    now,
    now
  );
  return {
    id,
    userId,
    ...input,
    completedAt,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateTaskForUser(
  id: string,
  userId: string,
  updates: Partial<{
    title: string;
    description: string;
    category: TaskCategory;
    priority: PriorityLevel;
    startDate: string;
    dueDate: string;
    status: TaskStatus;
    notes: string;
  }>
): Promise<TaskRecord | null> {
  if (!isValidIdForCurrentDb(id)) return null;
  const existing = await findTaskByIdForUser(id, userId);
  if (!existing) return null;

  const nextStatus = updates.status ?? existing.status;
  let nextCompletedAt = existing.completedAt;
  if (updates.status !== undefined) {
    nextCompletedAt = nextStatus === 'Completed' ? existing.completedAt ?? new Date().toISOString() : null;
  }

  if (getDbMode() === 'mongodb') {
    const doc = await TaskModel.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          ...updates,
          completedAt: nextCompletedAt ? new Date(nextCompletedAt) : null,
        },
      },
      { new: true, runValidators: true }
    ).lean();
    return doc ? mapMongoTask(doc as Record<string, unknown>) : null;
  }

  const merged: TaskRecord = {
    ...existing,
    ...updates,
    status: nextStatus,
    completedAt: nextCompletedAt,
    updatedAt: new Date().toISOString(),
  };

  const db = getSqliteDb();
  db.prepare(
    `UPDATE tasks SET title = ?, description = ?, category = ?, priority = ?, startDate = ?, dueDate = ?, status = ?, notes = ?, completedAt = ?, updatedAt = ?
     WHERE id = ? AND userId = ?`
  ).run(
    merged.title,
    merged.description,
    merged.category,
    merged.priority,
    merged.startDate,
    merged.dueDate,
    merged.status,
    merged.notes,
    merged.completedAt,
    merged.updatedAt,
    id,
    userId
  );

  return merged;
}

export async function deleteTaskForUser(id: string, userId: string): Promise<TaskRecord | null> {
  if (!isValidIdForCurrentDb(id)) return null;
  const existing = await findTaskByIdForUser(id, userId);
  if (!existing) return null;

  if (getDbMode() === 'mongodb') {
    await TaskModel.deleteOne({ _id: id, userId });
    return existing;
  }
  const db = getSqliteDb();
  db.prepare(`DELETE FROM tasks WHERE id = ? AND userId = ?`).run(id, userId);
  return existing;
}

// ---------------- ASSIGNMENTS ----------------

export async function listAssignmentsByUser(userId: string): Promise<AssignmentRecord[]> {
  if (getDbMode() === 'mongodb') {
    const docs = await AssignmentModel.find({ userId }).sort({ deadline: 1 }).lean();
    return docs.map((d) => mapMongoAssignment(d as Record<string, unknown>));
  }
  const db = getSqliteDb();
  const rows = db.prepare(`SELECT * FROM assignments WHERE userId = ? ORDER BY deadline ASC`).all(userId) as Record<string, unknown>[];
  return rows.map(mapSqliteAssignment);
}

export async function findAssignmentByIdForUser(id: string, userId: string): Promise<AssignmentRecord | null> {
  if (!isValidIdForCurrentDb(id)) return null;
  if (getDbMode() === 'mongodb') {
    const doc = await AssignmentModel.findOne({ _id: id, userId }).lean();
    return doc ? mapMongoAssignment(doc as Record<string, unknown>) : null;
  }
  const db = getSqliteDb();
  const row = db.prepare(`SELECT * FROM assignments WHERE id = ? AND userId = ?`).get(id, userId) as Record<string, unknown> | undefined;
  return row ? mapSqliteAssignment(row) : null;
}

export async function createAssignmentForUser(
  userId: string,
  input: {
    title: string;
    subject: string;
    description: string;
    assignedDate: string;
    deadline: string;
    priority: PriorityLevel;
    status: AssignmentStatus;
  }
): Promise<AssignmentRecord> {
  const submittedAt = input.status === 'Submitted' ? new Date().toISOString() : null;
  if (getDbMode() === 'mongodb') {
    const doc = await AssignmentModel.create({
      userId,
      ...input,
      submittedAt: submittedAt ? new Date(submittedAt) : null,
    });
    return mapMongoAssignment(doc.toObject() as Record<string, unknown>);
  }
  const db = getSqliteDb();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO assignments (id, userId, title, subject, description, assignedDate, deadline, priority, status, submittedAt, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    userId,
    input.title,
    input.subject,
    input.description,
    input.assignedDate,
    input.deadline,
    input.priority,
    input.status,
    submittedAt,
    now,
    now
  );
  return {
    id,
    userId,
    ...input,
    submittedAt,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateAssignmentForUser(
  id: string,
  userId: string,
  updates: Partial<{
    title: string;
    subject: string;
    description: string;
    assignedDate: string;
    deadline: string;
    priority: PriorityLevel;
    status: AssignmentStatus;
  }>
): Promise<AssignmentRecord | null> {
  if (!isValidIdForCurrentDb(id)) return null;
  const existing = await findAssignmentByIdForUser(id, userId);
  if (!existing) return null;

  const nextStatus = updates.status ?? existing.status;
  let nextSubmittedAt = existing.submittedAt;
  if (updates.status !== undefined) {
    nextSubmittedAt = nextStatus === 'Submitted' ? existing.submittedAt ?? new Date().toISOString() : null;
  }

  if (getDbMode() === 'mongodb') {
    const doc = await AssignmentModel.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          ...updates,
          submittedAt: nextSubmittedAt ? new Date(nextSubmittedAt) : null,
        },
      },
      { new: true, runValidators: true }
    ).lean();
    return doc ? mapMongoAssignment(doc as Record<string, unknown>) : null;
  }

  const merged: AssignmentRecord = {
    ...existing,
    ...updates,
    status: nextStatus,
    submittedAt: nextSubmittedAt,
    updatedAt: new Date().toISOString(),
  };

  const db = getSqliteDb();
  db.prepare(
    `UPDATE assignments SET title = ?, subject = ?, description = ?, assignedDate = ?, deadline = ?, priority = ?, status = ?, submittedAt = ?, updatedAt = ?
     WHERE id = ? AND userId = ?`
  ).run(
    merged.title,
    merged.subject,
    merged.description,
    merged.assignedDate,
    merged.deadline,
    merged.priority,
    merged.status,
    merged.submittedAt,
    merged.updatedAt,
    id,
    userId
  );

  return merged;
}

export async function deleteAssignmentForUser(id: string, userId: string): Promise<AssignmentRecord | null> {
  if (!isValidIdForCurrentDb(id)) return null;
  const existing = await findAssignmentByIdForUser(id, userId);
  if (!existing) return null;

  if (getDbMode() === 'mongodb') {
    await AssignmentModel.deleteOne({ _id: id, userId });
    return existing;
  }
  const db = getSqliteDb();
  db.prepare(`DELETE FROM assignments WHERE id = ? AND userId = ?`).run(id, userId);
  return existing;
}

// ---------------- ACTIVITIES ----------------

export async function logActivityForUser(
  userId: string,
  action: ActivityAction,
  entityType: ActivityEntityType,
  entityTitle: string
): Promise<void> {
  if (getDbMode() === 'mongodb') {
    await ActivityModel.create({ userId, action, entityType, entityTitle });
    return;
  }
  const db = getSqliteDb();
  db.prepare(
    `INSERT INTO activities (id, userId, action, entityType, entityTitle, createdAt)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(generateId(), userId, action, entityType, entityTitle, new Date().toISOString());
}

export async function listActivitiesByUser(userId: string, limit = 15): Promise<ActivityRecord[]> {
  if (getDbMode() === 'mongodb') {
    const docs = await ActivityModel.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean();
    return docs.map((d) => mapMongoActivity(d as Record<string, unknown>));
  }
  const db = getSqliteDb();
  const rows = db
    .prepare(`SELECT * FROM activities WHERE userId = ? ORDER BY createdAt DESC LIMIT ?`)
    .all(userId, limit) as Record<string, unknown>[];
  return rows.map(mapSqliteActivity);
}

// ---------------- NOTIFICATIONS ----------------

export async function createNotificationForUser(
  userId: string,
  input: { message: string; type: NotificationType; dedupeKey?: string | null }
): Promise<NotificationRecord | null> {
  if (input.dedupeKey) {
    if (getDbMode() === 'mongodb') {
      const exists = await NotificationModel.findOne({ userId, dedupeKey: input.dedupeKey }).lean();
      if (exists) return null;
    } else {
      const db = getSqliteDb();
      const exists = db
        .prepare(`SELECT id FROM notifications WHERE userId = ? AND dedupeKey = ?`)
        .get(userId, input.dedupeKey);
      if (exists) return null;
    }
  }

  if (getDbMode() === 'mongodb') {
    const doc = await NotificationModel.create({
      userId,
      message: input.message,
      type: input.type,
      dedupeKey: input.dedupeKey ?? null,
      isRead: false,
    });
    return mapMongoNotification(doc.toObject() as Record<string, unknown>);
  }

  const db = getSqliteDb();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO notifications (id, userId, message, type, dedupeKey, isRead, createdAt)
     VALUES (?, ?, ?, ?, ?, 0, ?)`
  ).run(id, userId, input.message, input.type, input.dedupeKey ?? null, now);

  return {
    id,
    userId,
    message: input.message,
    type: input.type,
    dedupeKey: input.dedupeKey ?? null,
    isRead: false,
    createdAt: now,
  };
}

export async function listNotificationsByUser(userId: string, limit = 30): Promise<NotificationRecord[]> {
  if (getDbMode() === 'mongodb') {
    const docs = await NotificationModel.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean();
    return docs.map((d) => mapMongoNotification(d as Record<string, unknown>));
  }
  const db = getSqliteDb();
  const rows = db
    .prepare(`SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC LIMIT ?`)
    .all(userId, limit) as Record<string, unknown>[];
  return rows.map(mapSqliteNotification);
}

export async function markNotificationReadForUser(id: string, userId: string): Promise<boolean> {
  if (!isValidIdForCurrentDb(id)) return false;
  if (getDbMode() === 'mongodb') {
    const res = await NotificationModel.updateOne({ _id: id, userId }, { $set: { isRead: true } });
    return res.matchedCount > 0;
  }
  const db = getSqliteDb();
  const res = db.prepare(`UPDATE notifications SET isRead = 1 WHERE id = ? AND userId = ?`).run(id, userId);
  return res.changes > 0;
}

export async function markAllNotificationsReadForUser(userId: string): Promise<void> {
  if (getDbMode() === 'mongodb') {
    await NotificationModel.updateMany({ userId, isRead: false }, { $set: { isRead: true } });
    return;
  }
  const db = getSqliteDb();
  db.prepare(`UPDATE notifications SET isRead = 1 WHERE userId = ? AND isRead = 0`).run(userId);
}

export async function deleteNotificationForUser(id: string, userId: string): Promise<boolean> {
  if (!isValidIdForCurrentDb(id)) return false;
  if (getDbMode() === 'mongodb') {
    const res = await NotificationModel.deleteOne({ _id: id, userId });
    return res.deletedCount > 0;
  }
  const db = getSqliteDb();
  const res = db.prepare(`DELETE FROM notifications WHERE id = ? AND userId = ?`).run(id, userId);
  return res.changes > 0;
}
