import { NextApiRequest, NextApiResponse } from 'next';
import { verifyToken, getUserById } from '../lib/auth';

export interface AuthRequest extends NextApiRequest {
  user?: {
    id: number;
    email: string;
    name: string;
    role: 'customer' | 'admin';
  };
}

/**
 * Middleware to verify authentication
 */
export async function requireAuth(
  req: AuthRequest,
  res: NextApiResponse,
  requireAdmin: boolean = false
): Promise<boolean> {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return false;
  }

  const token = authHeader.substring(7);
  const decoded = verifyToken(token);

  if (!decoded) {
    res.status(401).json({ error: 'Invalid token' });
    return false;
  }

  // Verify user still exists
  const user = await getUserById(decoded.id);
  if (!user) {
    res.status(401).json({ error: 'User not found' });
    return false;
  }

  if (requireAdmin && user.role !== 'admin') {
    res.status(403).json({ error: 'Admin access required' });
    return false;
  }

  req.user = user;
  return true;
}

