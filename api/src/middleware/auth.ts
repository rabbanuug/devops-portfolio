import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  admin?: boolean;
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  // FIX: SEC-001 — read token from httpOnly cookie instead of Authorization header
  const token = req.cookies?.admin_token;
  
  if (!token) {
    return res.status(401).json({ error: 'Missing or invalid token' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'change-this-secret');
    
    // FIX: SEC-004 — reject tokens with outdated versions
    const currentVersion = parseInt(process.env.TOKEN_VERSION || '1', 10);
    if ((payload as any).tokenVersion !== currentVersion) {
      res.clearCookie('admin_token');
      return res.status(401).json({ error: 'Session invalidated — please log in again' });
    }

    req.admin = true;
    next();
  } catch {
    res.clearCookie('admin_token');
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
