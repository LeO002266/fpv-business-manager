import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const IS_DEPLOYED = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET || (IS_DEPLOYED ? '' : 'fpv-jwt-secret-key-super-secure-2026');
  if (IS_DEPLOYED && secret.length < 32) {
    throw new Error('JWT_SECRET is missing or too short. Configure a unique secret of at least 32 characters in Vercel.');
  }
  return secret;
}

export interface AuthUser {
  id: string;
  organizationId: string;
  name: string;
  email: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function generateToken(user: AuthUser): string {
  return jwt.sign(user, getJwtSecret(), { expiresIn: '7d' });
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    if (!IS_DEPLOYED) {
      req.user = {
        id: 'user-owner-1',
        organizationId: 'org-fpv-default',
        name: 'Mohit Sharma (Owner)',
        email: 'owner@aeroshotsfpv.com',
        role: 'Owner'
      };
      return next();
    }
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];
  let secret: string;
  try {
    secret = getJwtSecret();
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Authentication is not configured.' });
  }

  try {
    const decoded = jwt.verify(token, secret) as AuthUser;
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requireRole(allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthenticated' });
    }
    if (!allowedRoles.includes(req.user.role) && req.user.role !== 'Owner') {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }
    next();
  };
}
