import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth } from '../../../../middleware/auth';
import { AuthRequest } from '../../../../middleware/auth';
import { sendPushNotification } from '../../../../lib/push-notifications';

export default async function handler(
  req: AuthRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Require admin authentication
    const isAuthenticated = await requireAuth(req, res, true);
    if (!isAuthenticated) return;

    const { title, body, data, targetUserId, targetDeviceType } = req.body;

    if (!title || !body) {
      return res.status(400).json({ error: 'Title and body are required' });
    }

    // Use the centralized push notification function
    const result = await sendPushNotification(
      title,
      body,
      data,
      targetUserId,
      targetDeviceType
    );

    if (result.sent === 0 && result.failed > 0) {
      return res.status(500).json({
        error: 'Failed to send notifications',
        sent: result.sent,
        failed: result.failed,
      });
    }

    return res.status(200).json({
      success: true,
      sent: result.sent,
      failed: result.failed,
    });
  } catch (error: any) {
    console.error('Error sending push notifications:', error);
    return res.status(500).json({ error: 'Failed to send notifications' });
  }
}

