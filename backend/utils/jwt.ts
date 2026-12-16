import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import type { Request, Response } from 'express';

const runtimeFallbackSecret = crypto.randomBytes(32).toString('hex');

function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : runtimeFallbackSecret;
}

export const AUTH_COOKIE_NAME = 'studyflow_token';

export interface JwtPayloadData {
  userId: string;
  email: string;
}

export function signAuthToken(payload: JwtPayloadData, rememberMe = false): string {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: rememberMe ? '30d' : '7d',
  });
}

export function verifyAuthToken(token: string): JwtPayloadData {
  const decoded = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
  if (!decoded || typeof decoded.userId !== 'string' || typeof decoded.email !== 'string') {
    throw new Error('Invalid token payload');
  }
  return { userId: decoded.userId, email: decoded.email };
}

function isHttpsRequest(req: Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') {
    return true;
  }
  return req.secure;
}

export function setAuthCookie(req: Request, res: Response, token: string, rememberMe = false): void {
  const maxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
  const isHttps = isHttpsRequest(req);

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: isHttps,
    path: '/',
    maxAge,
  });
}

export function clearAuthCookie(req: Request, res: Response): void {
  const isHttps = isHttpsRequest(req);
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: isHttps,
    path: '/',
  });
}
