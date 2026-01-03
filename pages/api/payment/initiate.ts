import { NextApiRequest, NextApiResponse } from 'next';
import { initiateSifaloPayCheckout } from '../../../lib/sifalopay';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { amount, orderId, returnUrl } = req.body;

    if (!amount || !orderId || !returnUrl) {
      return res.status(400).json({ error: 'Missing required parameters: amount, orderId, returnUrl' });
    }

    const checkoutData = await initiateSifaloPayCheckout(
      parseFloat(amount),
      orderId,
      returnUrl
    );

    return res.status(200).json(checkoutData);
  } catch (error: any) {
    console.error('Payment initiation error:', error);
    return res.status(500).json({ error: error.message || 'Failed to initiate payment' });
  }
}

