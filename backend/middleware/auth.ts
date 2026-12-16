import type { Request, Response, NextFunction } from 'express';
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../utils/jwt.ts';
import { findUserById, type SafeUser, toSafeUser } from '../services/store.ts';

export interface AuthenticatedRequest extends Request {
  user?: SafeUser;
}

function isSameOriginMutation(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0].trim() || req.headers.host;

  // If browser sends Origin, verify it matches the server host
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      return originHost === host;
    } catch {
      return false;
    }
  }
  // Fallback: require custom X-Requested-With header if Origin is absent
  return req.headers['x-requested-with'] === 'STUDYFLOW';
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken =
      typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : undefined;
    const cookieToken = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;

    const token = bearerToken || cookieToken;
    if (!token) {
      res.status(401).json({ message: 'Authentication required. Please log in.' });
      return;
    }

    // Enforce origin check when relying solely on cookies for state-changing requests
    if (!bearerToken && cookieToken && !isSameOriginMutation(req)) {
      res.status(403).json({ message: 'Cross-origin mutation rejected.' });
      return;
    }

    const decoded = verifyAuthToken(token);
    const user = await findUserById(decoded.userId);
    if (!user) {
      res.status(401).json({ message: 'Session expired or user no longer exists.' });
      return;
    }

    req.user = toSafeUser(user);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
}
