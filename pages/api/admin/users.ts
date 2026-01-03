import { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth } from '../../../middleware/auth';
import { query } from '../../../lib/db';
import { AuthRequest } from '../../../middleware/auth';

export default async function handler(req: AuthRequest, res: NextApiResponse) {
  // Require admin authentication
  const isAuthenticated = await requireAuth(req, res, true);
  if (!isAuthenticated) return;

  try {
    if (req.method === 'GET') {
      const users = await query(
        'SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC'
      );
      return res.status(200).json(users);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error: any) {
    console.error('Admin users error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

