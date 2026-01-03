import { NextApiRequest, NextApiResponse } from 'next';
import { verifySifaloPayTransaction } from '../../../lib/sifalopay';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { sid, order_id } = req.body;

    if (!sid && !order_id) {
      return res.status(400).json({ error: 'Either sid or order_id must be provided' });
    }

    const verificationData = await verifySifaloPayTransaction(sid, order_id);

    return res.status(200).json(verificationData);
  } catch (error: any) {
    console.error('Payment verification error:', error);
    return res.status(500).json({ error: error.message || 'Failed to verify payment' });
  }
}

