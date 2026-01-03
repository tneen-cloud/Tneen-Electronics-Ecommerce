import type { NextApiRequest, NextApiResponse } from 'next';
import { getDbPool } from '../../../lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { token, deviceType, userAgent } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }

    const pool = getDbPool();
    
    // Get user_id from session/cookie if available (optional)
    const userId = req.body.userId || null;

    // Check if token already exists
    const [existing] = await pool.execute(
      'SELECT id FROM fcm_tokens WHERE token = ?',
      [token]
    );

    if (Array.isArray(existing) && existing.length > 0) {
      // Update existing token
      await pool.execute(
        `UPDATE fcm_tokens 
         SET user_id = ?, device_type = ?, user_agent = ?, is_active = TRUE, updated_at = NOW()
         WHERE token = ?`,
        [userId, deviceType || 'web', userAgent || null, token]
      );
      return res.status(200).json({ message: 'Token updated successfully' });
    } else {
      // Insert new token
      await pool.execute(
        `INSERT INTO fcm_tokens (user_id, token, device_type, user_agent, is_active)
         VALUES (?, ?, ?, ?, TRUE)`,
        [userId, token, deviceType || 'web', userAgent || null]
      );
      return res.status(201).json({ message: 'Token registered successfully' });
    }
  } catch (error: any) {
    console.error('Error registering FCM token:', error);
    return res.status(500).json({ error: 'Failed to register token' });
  }
}

