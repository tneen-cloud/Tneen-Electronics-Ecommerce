import type { NextApiRequest, NextApiResponse } from 'next';
import { getDbPool } from '../../lib/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  }

  try {
    const pool = getDbPool();
    
    // Get offer settings from store_settings
    const [settingsRows] = await pool.execute(
      'SELECT setting_key, setting_value FROM store_settings WHERE setting_key IN (?, ?, ?, ?)',
      ['offer_product_id', 'offer_discount', 'offer_title', 'offer_description']
    );

    const offerSettings: Record<string, string> = {};
    (settingsRows as any[]).forEach((row: any) => {
      offerSettings[row.setting_key] = row.setting_value;
    });

    res.status(200).json({
      productId: offerSettings.offer_product_id || null,
      discountPercentage: offerSettings.offer_discount ? parseInt(offerSettings.offer_discount) : 25,
      title: offerSettings.offer_title || null,
      description: offerSettings.offer_description || null,
    });
  } catch (error: any) {
    console.error('Error fetching offer settings:', error);
    res.status(500).json({ error: 'Failed to fetch offer settings' });
  }
}

