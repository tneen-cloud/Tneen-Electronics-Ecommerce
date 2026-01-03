import { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth, AuthRequest } from '../../../middleware/auth';
import { query } from '../../../lib/db';

export default async function handler(req: AuthRequest, res: NextApiResponse) {
  const isAuthenticated = await requireAuth(req, res, true);
  if (!isAuthenticated) return;

  try {
    if (req.method === 'GET') {
      const categories = await query('SELECT id, name, slug, parent_id, is_active FROM categories ORDER BY name');
      return res.status(200).json(Array.isArray(categories) ? categories : []);
    }

    if (req.method === 'POST') {
      const { name, slug, description, image_url, parent_id, is_active } = req.body;

      if (!name || !slug) {
        return res.status(400).json({ error: 'Name and slug are required' });
      }

      const result = await query(
        'INSERT INTO categories (name, slug, description, image_url, parent_id, is_active) VALUES (?, ?, ?, ?, ?, ?)',
        [name, slug, description || null, image_url || null, parent_id || null, is_active !== undefined ? is_active : true]
      ) as any;

      const newCategory = await query('SELECT * FROM categories WHERE id = ?', [result.insertId]);
      return res.status(201).json(Array.isArray(newCategory) ? newCategory[0] : newCategory);
    }

    if (req.method === 'PUT') {
      const { id, name, slug, description, image_url, parent_id, is_active } = req.body;

      if (!id) {
        return res.status(400).json({ error: 'Category ID is required' });
      }

      await query(
        'UPDATE categories SET name = ?, slug = ?, description = ?, image_url = ?, parent_id = ?, is_active = ? WHERE id = ?',
        [name, slug || name.toLowerCase().replace(/\s+/g, '-'), description || null, image_url || null, parent_id || null, is_active !== undefined ? is_active : true, id]
      );

      const updatedCategory = await query('SELECT * FROM categories WHERE id = ?', [id]);
      return res.status(200).json(Array.isArray(updatedCategory) ? updatedCategory[0] : updatedCategory);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;

      if (!id) {
        return res.status(400).json({ error: 'Category ID is required' });
      }

      await query('DELETE FROM categories WHERE id = ?', [id]);
      return res.status(200).json({ message: 'Category deleted successfully' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error: any) {
    console.error('Admin categories API error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

