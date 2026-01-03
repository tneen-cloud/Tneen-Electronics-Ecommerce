import { NextApiRequest, NextApiResponse } from 'next';
import { query } from '../../../lib/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id, brand, search } = req.query;

    if (id) {
      const products = await query(
        'SELECT * FROM products WHERE id = ? AND is_active = TRUE',
        [id]
      );
      
      if (Array.isArray(products) && products.length > 0) {
        const product = products[0] as any;
        
        // Parse JSON fields safely
        let ports = [];
        let connectivity = [];
        let features = [];
        let gallery = null;
        let variants = null;

        try {
          if (product.ports && typeof product.ports === 'string') {
            ports = JSON.parse(product.ports);
          } else if (Array.isArray(product.ports)) {
            ports = product.ports;
          }
        } catch (e) {}
        
        try {
          if (product.connectivity && typeof product.connectivity === 'string') {
            connectivity = JSON.parse(product.connectivity);
          } else if (Array.isArray(product.connectivity)) {
            connectivity = product.connectivity;
          }
        } catch (e) {}
        
        try {
          if (product.features && typeof product.features === 'string') {
            features = JSON.parse(product.features);
          } else if (Array.isArray(product.features)) {
            features = product.features;
          }
        } catch (e) {}
        
        try {
          if (product.gallery && typeof product.gallery === 'string') {
            gallery = JSON.parse(product.gallery);
          } else if (Array.isArray(product.gallery)) {
            gallery = product.gallery;
          }
        } catch (e) {}
        
        try {
          if (product.variants && typeof product.variants === 'string') {
            variants = JSON.parse(product.variants);
          } else if (Array.isArray(product.variants)) {
            variants = product.variants;
          }
        } catch (e) {}

        // Transform to frontend format
        const transformed = {
          id: product.id.toString(),
          name: product.name,
          price: parseFloat(product.price_usd) || 0,
          brand: product.brand || '',
          modelNumber: product.model_number,
          specs: {
            processor: product.processor,
            ram: product.ram,
            storage: product.storage,
            screen: product.screen,
            gpu: product.gpu,
            battery: product.battery,
            weight: product.weight,
            os: product.os,
            ports: ports,
            connectivity: connectivity,
            display: product.display,
            keyboard: product.keyboard,
            webcam: product.webcam,
            audio: product.audio,
            features: features || [],
          },
          image: product.image_url,
          gallery: gallery,
          variants: variants,
        };
        
        return res.status(200).json(transformed);
      }
      return res.status(404).json({ error: 'Product not found' });
    }

    let sql = 'SELECT * FROM products WHERE is_active = TRUE';
    const params: any[] = [];

    if (brand) {
      sql += ' AND brand = ?';
      params.push(brand);
    }

    if (search) {
      const searchTerm = `%${search}%`;
      // Search across all relevant fields including technical specifications
      sql += ` AND (
        name LIKE ? OR 
        description LIKE ? OR 
        brand LIKE ? OR 
        model_number LIKE ? OR
        processor LIKE ? OR
        ram LIKE ? OR
        storage LIKE ? OR
        screen LIKE ? OR
        gpu LIKE ? OR
        battery LIKE ? OR
        os LIKE ? OR
        display LIKE ? OR
        keyboard LIKE ?
      )`;
      params.push(
        searchTerm, searchTerm, searchTerm, searchTerm,
        searchTerm, searchTerm, searchTerm, searchTerm,
        searchTerm, searchTerm, searchTerm, searchTerm
      );
    }

    sql += ' ORDER BY created_at DESC';

    const products = await query(sql, params);

    console.log('Products query result:', Array.isArray(products) ? products.length : 'Not an array', typeof products);

    if (!Array.isArray(products)) {
      console.error('Products is not an array:', products);
      return res.status(200).json([]);
    }

    if (products.length === 0) {
      console.log('No products found in database');
      return res.status(200).json([]);
    }

    // Transform database format to frontend Product format
    const transformedProducts = (products as any[]).map((product) => {
      // Parse JSON fields safely
      let ports = [];
      let connectivity = [];
      let features = [];
      let gallery = null;
      let variants = null;

      try {
        if (product.ports) {
          if (typeof product.ports === 'string') {
            ports = JSON.parse(product.ports);
          } else if (Array.isArray(product.ports)) {
            ports = product.ports;
          }
        }
      } catch (e) {}
      
      try {
        if (product.connectivity) {
          if (typeof product.connectivity === 'string') {
            connectivity = JSON.parse(product.connectivity);
          } else if (Array.isArray(product.connectivity)) {
            connectivity = product.connectivity;
          }
        }
      } catch (e) {}
      
      try {
        if (product.features) {
          if (typeof product.features === 'string') {
            features = JSON.parse(product.features);
          } else if (Array.isArray(product.features)) {
            features = product.features;
          }
        }
      } catch (e) {}
      
      try {
        if (product.gallery) {
          if (typeof product.gallery === 'string') {
            gallery = JSON.parse(product.gallery);
          } else if (Array.isArray(product.gallery)) {
            gallery = product.gallery;
          }
        }
      } catch (e) {}
      
      try {
        if (product.variants) {
          if (typeof product.variants === 'string') {
            variants = JSON.parse(product.variants);
          } else if (Array.isArray(product.variants)) {
            variants = product.variants;
          }
        }
      } catch (e) {}

      return {
        id: product.id.toString(),
        name: product.name,
        price: parseFloat(product.price_usd) || 0,
        brand: product.brand || '',
        modelNumber: product.model_number,
        specs: {
          processor: product.processor,
          ram: product.ram,
          storage: product.storage,
          screen: product.screen,
          gpu: product.gpu,
          battery: product.battery,
          weight: product.weight,
          os: product.os,
          ports: ports,
          connectivity: connectivity,
          display: product.display,
          keyboard: product.keyboard,
          webcam: product.webcam,
          audio: product.audio,
          features: features || [],
        },
        image: product.image_url,
        gallery: gallery,
        variants: variants,
      };
    });

    return res.status(200).json(transformedProducts);
  } catch (error: any) {
    console.error('Products API error:', error);
    console.error('Error details:', error.message, error.stack);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

