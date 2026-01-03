import type { NextApiRequest, NextApiResponse } from 'next';
import { getDbPool } from '../../../lib/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const pool = getDbPool();
      const [rows] = await pool.execute('SELECT setting_key, setting_value, setting_type FROM store_settings');
      
      const settings: Record<string, any> = {};
      (rows as any[]).forEach((row: any) => {
        const value = row.setting_value;
        if (row.setting_type === 'number') {
          settings[row.setting_key] = parseFloat(value) || 0;
        } else if (row.setting_type === 'boolean') {
          settings[row.setting_key] = value === 'true' || value === '1';
        } else if (row.setting_type === 'json') {
          try {
            settings[row.setting_key] = JSON.parse(value);
          } catch {
            settings[row.setting_key] = value;
          }
        } else {
          settings[row.setting_key] = value;
        }
      });

      res.status(200).json(settings);
    } catch (error: any) {
      console.error('Error fetching settings:', error);
      res.status(500).json({ error: 'Failed to fetch settings' });
    }
  } else if (req.method === 'PUT') {
    try {
      // Verify admin authentication
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // TODO: Verify token with admin authentication
      // For now, we'll allow the request if token exists

      const pool = getDbPool();
      const settings = req.body;

      // Update or insert each setting
      for (const [key, value] of Object.entries(settings)) {
        const settingValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
        const settingType = typeof value === 'number' ? 'number' : 
                           typeof value === 'boolean' ? 'boolean' :
                           typeof value === 'object' ? 'json' : 'text';

        await pool.execute(
          'INSERT INTO store_settings (setting_key, setting_value, setting_type) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE setting_value = ?, setting_type = ?',
          [key, settingValue, settingType, settingValue, settingType]
        );
      }

      res.status(200).json({ message: 'Settings saved successfully' });
    } catch (error: any) {
      console.error('Error saving settings:', error);
      res.status(500).json({ error: 'Failed to save settings' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'PUT']);
    res.status(405).json({ error: `Method ${req.method} not allowed` });
  }
}

