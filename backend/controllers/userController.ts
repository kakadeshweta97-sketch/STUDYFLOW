import bcrypt from 'bcryptjs';
import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import {
  findUserById,
  toSafeUser,
  updateUserPassword,
  updateUserProfile,
} from '../services/store.ts';
import { isNonEmptyString, isOneOf, isStrongPassword, sanitizeString, STUDENT_TYPES } from '../utils/validation.ts';
import type { StudentType } from '../models/User.ts';

export function getProfile(req: AuthenticatedRequest, res: Response): void {
  res.json({ user: req.user });
}

export async function updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const body = req.body ?? {};
    const updates: {
      name?: string;
      studentType?: StudentType;
      theme?: 'light' | 'dark';
      deadlineReminders?: boolean;
    } = {};

    if (body.name !== undefined) {
      const name = sanitizeString(body.name, 80);
      if (!isNonEmptyString(name, 2, 80)) {
        res.status(400).json({ message: 'Full name must be between 2 and 80 characters.' });
        return;
      }
      updates.name = name;
    }

    if (body.studentType !== undefined) {
      if (!isOneOf(body.studentType, STUDENT_TYPES)) {
        res.status(400).json({ message: 'Please select School Student, College Student, or Other.' });
        return;
      }
      updates.studentType = body.studentType;
    }

    if (body.theme !== undefined) {
      if (body.theme !== 'light' && body.theme !== 'dark') {
        res.status(400).json({ message: 'Theme must be light or dark.' });
        return;
      }
      updates.theme = body.theme;
    }

    if (body.deadlineReminders !== undefined) {
      updates.deadlineReminders = Boolean(body.deadlineReminders);
    }

    const updated = await updateUserProfile(userId, updates);
    if (!updated) {
      res.status(404).json({ message: 'User profile not found.' });
      return;
    }

    res.json({ message: 'Profile updated successfully.', user: toSafeUser(updated) });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const body = req.body ?? {};
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

    if (!currentPassword || !newPassword || !confirmPassword) {
      res.status(400).json({ message: 'All password fields are required.' });
      return;
    }

    const user = await findUserById(userId);
    if (!user) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    const validCurrent = await bcrypt.compare(currentPassword, user.password);
    if (!validCurrent) {
      res.status(401).json({ message: 'Current password is incorrect.' });
      return;
    }

    const strength = isStrongPassword(newPassword);
    if (!strength.valid) {
      res.status(400).json({ message: strength.message });
      return;
    }

    if (newPassword !== confirmPassword) {
      res.status(400).json({ message: 'New password and confirmation do not match.' });
      return;
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    await updateUserPassword(userId, hashed);

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
}
