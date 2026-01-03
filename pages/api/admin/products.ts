import { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth } from '../../../middleware/auth';
import { query } from '../../../lib/db';
import { AuthRequest } from '../../../middleware/auth';

export default async function handler(req: AuthRequest, res: NextApiResponse) {
  // Require admin authentication
  const isAuthenticated = await requireAuth(req, res, true);
  if (!isAuthenticated) return;

  try {
    if (req.method === 'GET') {
      // Get all products or single product
      const { id } = req.query;

      if (id) {
        const products = await query('SELECT * FROM products WHERE id = ?', [id]);
        if (Array.isArray(products) && products.length > 0) {
          const product = products[0] as any;
          // Parse JSON fields safely
          try {
            if (product.ports && typeof product.ports === 'string') {
              product.ports = JSON.parse(product.ports);
            }
          } catch (e) {}
          try {
            if (product.connectivity && typeof product.connectivity === 'string') {
              product.connectivity = JSON.parse(product.connectivity);
            }
          } catch (e) {}
          try {
            if (product.features && typeof product.features === 'string') {
              product.features = JSON.parse(product.features);
            }
          } catch (e) {}
          try {
            if (product.gallery && typeof product.gallery === 'string') {
              product.gallery = JSON.parse(product.gallery);
            }
          } catch (e) {}
          try {
            if (product.variants && typeof product.variants === 'string') {
              product.variants = JSON.parse(product.variants);
            }
          } catch (e) {}
          return res.status(200).json(product);
        }
        return res.status(404).json({ error: 'Product not found' });
      }

      const products = await query('SELECT * FROM products ORDER BY created_at DESC');
      return res.status(200).json(products);
    }

    if (req.method === 'POST') {
      // Create new product
      const {
        name,
        price_usd,
        brand,
        model_number,
        image_url,
        description,
        processor,
        ram,
        storage,
        screen,
        gpu,
        battery,
        weight,
        os,
        display,
        keyboard,
        webcam,
        audio,
        ports,
        connectivity,
        features,
        gallery,
        variants,
        category_id,
        stock_quantity,
        low_stock_threshold,
        discount_percentage,
        discount_start_date,
        discount_end_date,
        meta_title,
        meta_description,
        slug,
      } = req.body;

      // Generate slug from name if not provided
      const productSlug = slug || name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

      const result = await query(
        `INSERT INTO products (
          name, price_usd, brand, model_number, image_url, description,
          processor, ram, storage, screen, gpu, battery, weight, os,
          display, keyboard, webcam, audio, ports, connectivity, features, gallery, variants,
          category_id, stock_quantity, low_stock_threshold, discount_percentage,
          discount_start_date, discount_end_date, meta_title, meta_description, slug
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          name,
          price_usd,
          brand || null,
          model_number || null,
          image_url || null,
          description || null,
          processor || null,
          ram || null,
          storage || null,
          screen || null,
          gpu || null,
          battery || null,
          weight || null,
          os || null,
          display || null,
          keyboard || null,
          webcam || null,
          audio || null,
          ports ? JSON.stringify(ports) : null,
          connectivity ? JSON.stringify(connectivity) : null,
          features ? JSON.stringify(features) : null,
          gallery ? JSON.stringify(gallery) : null,
          variants ? JSON.stringify(variants) : null,
          category_id ? parseInt(category_id) : null,
          stock_quantity ? parseInt(stock_quantity) : 0,
          low_stock_threshold ? parseInt(low_stock_threshold) : 10,
          discount_percentage ? parseFloat(discount_percentage) : 0,
          discount_start_date || null,
          discount_end_date || null,
          meta_title || null,
          meta_description || null,
          productSlug,
        ]
      ) as any;

      const newProduct = await query('SELECT * FROM products WHERE id = ?', [result.insertId]);
      return res.status(201).json(Array.isArray(newProduct) ? newProduct[0] : newProduct);
    }

    if (req.method === 'PUT') {
      // Update product
      const {
        id,
        name,
        price_usd,
        brand,
        model_number,
        image_url,
        description,
        processor,
        ram,
        storage,
        screen,
        gpu,
        battery,
        weight,
        os,
        display,
        keyboard,
        webcam,
        audio,
        ports,
        connectivity,
        features,
        gallery,
        category_id,
        stock_quantity,
        low_stock_threshold,
        discount_percentage,
        discount_start_date,
        discount_end_date,
        meta_title,
        meta_description,
        slug,
        is_active,
      } = req.body;

      if (!id) {
        return res.status(400).json({ error: 'Product ID is required' });
      }

      // Generate slug from name if not provided
      const productSlug = slug || (name ? name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') : null);

      await query(
        `UPDATE products SET
          name = ?,
          price_usd = ?,
          brand = ?,
          model_number = ?,
          image_url = ?,
          description = ?,
          processor = ?,
          ram = ?,
          storage = ?,
          screen = ?,
          gpu = ?,
          battery = ?,
          weight = ?,
          os = ?,
          display = ?,
          keyboard = ?,
          webcam = ?,
          audio = ?,
          ports = ?,
          connectivity = ?,
          features = ?,
          gallery = ?,
          category_id = ?,
          stock_quantity = ?,
          low_stock_threshold = ?,
          discount_percentage = ?,
          discount_start_date = ?,
          discount_end_date = ?,
          meta_title = ?,
          meta_description = ?,
          slug = ?,
          is_active = ?
        WHERE id = ?`,
        [
          name,
          price_usd,
          brand || null,
          model_number || null,
          image_url || null,
          description || null,
          processor || null,
          ram || null,
          storage || null,
          screen || null,
          gpu || null,
          battery || null,
          weight || null,
          os || null,
          display || null,
          keyboard || null,
          webcam || null,
          audio || null,
          ports ? JSON.stringify(ports) : null,
          connectivity ? JSON.stringify(connectivity) : null,
          features ? JSON.stringify(features) : null,
          gallery ? JSON.stringify(gallery) : null,
          category_id ? parseInt(category_id) : null,
          stock_quantity !== undefined ? parseInt(stock_quantity) : null,
          low_stock_threshold !== undefined ? parseInt(low_stock_threshold) : null,
          discount_percentage !== undefined ? parseFloat(discount_percentage) : null,
          discount_start_date || null,
          discount_end_date || null,
          meta_title || null,
          meta_description || null,
          productSlug,
          is_active !== undefined ? is_active : true,
          id,
        ]
      );

      const updatedProduct = await query('SELECT * FROM products WHERE id = ?', [id]);
      return res.status(200).json(Array.isArray(updatedProduct) ? updatedProduct[0] : updatedProduct);
    }

    if (req.method === 'DELETE') {
      // Delete product
      const { id } = req.query;

      if (!id) {
        return res.status(400).json({ error: 'Product ID is required' });
      }

      await query('DELETE FROM products WHERE id = ?', [id]);
      return res.status(200).json({ message: 'Product deleted successfully' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error: any) {
    console.error('Admin products error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

