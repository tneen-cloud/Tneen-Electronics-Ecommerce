import { NextApiRequest, NextApiResponse } from 'next';
import { processEWalletPayment } from '../../../lib/sifalopay';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { account, gateway, amount, orderId } = req.body;

    // Check for required parameters (amount can be 0 for free products)
    if (!account || account.trim() === '') {
      return res.status(400).json({ error: 'Missing required parameter: account' });
    }
    if (!gateway || gateway.trim() === '') {
      return res.status(400).json({ error: 'Missing required parameter: gateway' });
    }
    if (amount === undefined || amount === null) {
      return res.status(400).json({ error: 'Missing required parameter: amount' });
    }
    if (!orderId || orderId.trim() === '') {
      return res.status(400).json({ error: 'Missing required parameter: orderId' });
    }

    const validGateways = ['waafi', 'edahab'];
    if (!validGateways.includes(gateway)) {
      return res.status(400).json({ error: 'Invalid gateway. Must be one of: waafi (ZAAD), edahab' });
    }

    const paymentData = await processEWalletPayment(
      account,
      gateway,
      parseFloat(amount),
      orderId
    );

    return res.status(200).json(paymentData);
  } catch (error: any) {
    console.error('Payment processing error:', error);
    return res.status(500).json({ error: error.message || 'Failed to process payment' });
  }
}

