import type { NextApiRequest, NextApiResponse } from 'next';
import { query } from '../../../lib/db';
import { verifyToken } from '../../../lib/auth';
import { requireAuth } from '../../../middleware/auth';
import { AuthRequest } from '../../../middleware/auth';

export default async function handler(
  req: AuthRequest,
  res: NextApiResponse
) {
  try {
    // Require admin authentication
    const isAuthenticated = await requireAuth(req, res, true);
    if (!isAuthenticated) return;

    if (req.method === 'GET') {
      const { filter } = req.query;
      let queryStr = 'SELECT * FROM admin_notifications';
      const params: any[] = [];

      if (filter === 'unread') {
        queryStr += ' WHERE is_read = FALSE';
      }

      queryStr += ' ORDER BY created_at DESC LIMIT 100';

      const notifications = await query(queryStr, params);
      return res.status(200).json(Array.isArray(notifications) ? notifications : [notifications]);
    }

    if (req.method === 'PUT') {
      const { id, is_read } = req.body;

      if (!id) {
        return res.status(400).json({ error: 'Notification ID is required' });
      }

      await query(
        'UPDATE admin_notifications SET is_read = ? WHERE id = ?',
        [is_read ? 1 : 0, id]
      );

      return res.status(200).json({ message: 'Notification updated' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error: any) {
    console.error('Admin notifications error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

