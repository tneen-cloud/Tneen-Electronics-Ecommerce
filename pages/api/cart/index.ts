import { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth } from '../../../middleware/auth';
import { query } from '../../../lib/db';
import { AuthRequest } from '../../../middleware/auth';

export default async function handler(req: AuthRequest, res: NextApiResponse) {
  // Require authentication
  const isAuthenticated = await requireAuth(req, res, false);
  if (!isAuthenticated) return;

  try {
    if (req.method === 'GET') {
      // Get user's cart
      const cartItems = await query(
        `SELECT ci.*, p.*, ci.quantity, ci.id as cart_item_id
         FROM cart_items ci
         JOIN products p ON ci.product_id = p.id
         WHERE ci.user_id = ? AND p.is_active = TRUE`,
        [req.user!.id]
      );

      return res.status(200).json(cartItems || []);
    }

    if (req.method === 'POST') {
      // Add item to cart
      const { product_id, quantity } = req.body;

      if (!product_id || !quantity) {
        return res.status(400).json({ error: 'Product ID and quantity are required' });
      }

      // Check if item already in cart
      const existing = await query(
        'SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?',
        [req.user!.id, product_id]
      );

      if (Array.isArray(existing) && existing.length > 0) {
        // Update quantity
        await query(
          'UPDATE cart_items SET quantity = quantity + ? WHERE user_id = ? AND product_id = ?',
          [quantity, req.user!.id, product_id]
        );
      } else {
        // Add new item
        await query(
          'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
          [req.user!.id, product_id, quantity]
        );
      }

      return res.status(200).json({ message: 'Item added to cart' });
    }

    if (req.method === 'DELETE') {
      // Remove item from cart
      const { product_id } = req.body;

      if (!product_id) {
        return res.status(400).json({ error: 'Product ID is required' });
      }

      await query(
        'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?',
        [req.user!.id, product_id]
      );

      return res.status(200).json({ message: 'Item removed from cart' });
    }

    if (req.method === 'PUT') {
      // Update cart item quantity
      const { product_id, quantity } = req.body;

      if (!product_id || quantity === undefined) {
        return res.status(400).json({ error: 'Product ID and quantity are required' });
      }

      if (quantity <= 0) {
        // Remove item if quantity is 0 or less
        await query(
          'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?',
          [req.user!.id, product_id]
        );
      } else {
        await query(
          'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?',
          [quantity, req.user!.id, product_id]
        );
      }

      return res.status(200).json({ message: 'Cart updated' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error: any) {
    console.error('Cart API error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

