import bcrypt from 'bcryptjs';
import type { Request, Response, NextFunction } from 'express';
import { createUser, findUserByEmail, toSafeUser, createNotificationForUser } from '../services/store.ts';
import { clearAuthCookie, setAuthCookie, signAuthToken } from '../utils/jwt.ts';
import { isNonEmptyString, isOneOf, isStrongPassword, isValidEmail, sanitizeString, STUDENT_TYPES } from '../utils/validation.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body ?? {};
    const name = sanitizeString(body.name, 80);
    const email = sanitizeString(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';
    const studentType = body.studentType ?? 'College Student';

    if (!isNonEmptyString(name, 2, 80)) {
      res.status(400).json({ message: 'Full name must be between 2 and 80 characters.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ message: 'Please provide a valid email address.' });
      return;
    }
    if (!isOneOf(studentType, STUDENT_TYPES)) {
      res.status(400).json({ message: 'Please select School Student, College Student, or Other.' });
      return;
    }
    const passwordCheck = isStrongPassword(password);
    if (!passwordCheck.valid) {
      res.status(400).json({ message: passwordCheck.message });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ message: 'Password and confirm password do not match.' });
      return;
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      res.status(409).json({ message: 'An account with this email address already exists.' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const created = await createUser({
      name,
      email,
      password: hashedPassword,
      studentType,
    });

    await createNotificationForUser(created.id, {
      message: `Welcome to STUDYFLOW, ${created.name}. Start by adding your first task or assignment.`,
      type: 'info',
      dedupeKey: `welcome:${created.id}`,
    });

    const token = signAuthToken({ userId: created.id, email: created.email }, false);
    setAuthCookie(req, res, token, false);

    res.status(201).json({
      message: 'Account created successfully.',
      user: toSafeUser(created),
      token,
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body ?? {};
    const email = sanitizeString(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const rememberMe = Boolean(body.rememberMe);

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ message: 'Please enter both a valid email address and your password.' });
      return;
    }

    const user = await findUserByEmail(email);
    if (!user) {
      res.status(401).json({ message: 'Invalid email address or password.' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ message: 'Invalid email address or password.' });
      return;
    }

    const token = signAuthToken({ userId: user.id, email: user.email }, rememberMe);
    setAuthCookie(req, res, token, rememberMe);

    res.json({
      message: 'Signed in successfully.',
      user: toSafeUser(user),
      token,
    });
  } catch (err) {
    next(err);
  }
}

export function logout(req: Request, res: Response): void {
  clearAuthCookie(req, res);
  res.json({ message: 'Signed out successfully.' });
}

export function me(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Not authenticated.' });
    return;
  }
  res.json({ user: req.user });
}
