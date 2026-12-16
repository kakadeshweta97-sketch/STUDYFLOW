import type { StudentType } from '../models/User.ts';
import type { TaskCategory, PriorityLevel, TaskStatus } from '../models/Task.ts';
import type { AssignmentStatus } from '../models/Assignment.ts';

export const STUDENT_TYPES: readonly StudentType[] = [
  'School Student',
  'College Student',
  'Other',
];

export const TASK_CATEGORIES: readonly TaskCategory[] = [
  'Assignment',
  'Study',
  'Examination',
  'Project',
  'Personal',
  'Other',
];

export const PRIORITY_LEVELS: readonly PriorityLevel[] = ['High', 'Medium', 'Low'];
export const TASK_STATUSES: readonly TaskStatus[] = ['Pending', 'In Progress', 'Completed'];
export const ASSIGNMENT_STATUSES: readonly AssignmentStatus[] = ['Not Started', 'In Progress', 'Submitted'];

export function sanitizeString(val: unknown, maxLen = 2000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function isNonEmptyString(val: unknown, minLen = 1, maxLen = 200): val is string {
  return typeof val === 'string' && val.trim().length >= minLen && val.trim().length <= maxLen;
}

export function isValidEmail(val: unknown): val is string {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed) && trimmed.length <= 160;
}

export function isStrongPassword(val: unknown): { valid: boolean; message?: string } {
  if (typeof val !== 'string') {
    return { valid: false, message: 'Password must be a text value.' };
  }
  if (val.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long.' };
  }
  if (val.length > 128) {
    return { valid: false, message: 'Password cannot exceed 128 characters.' };
  }
  if (!/[A-Za-z]/.test(val) || !/[0-9]/.test(val)) {
    return { valid: false, message: 'Password must include at least one letter and one number.' };
  }
  return { valid: true };
}

export function isValidIsoDateString(val: unknown): val is string {
  if (typeof val !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val.trim())) return false;
  const parsed = new Date(`${val.trim()}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime());
}

export function isOneOf<T extends string>(val: unknown, allowed: readonly T[]): val is T {
  return typeof val === 'string' && (allowed as readonly string[]).includes(val);
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
