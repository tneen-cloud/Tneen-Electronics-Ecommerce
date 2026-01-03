import { query } from '../lib/db';
import fs from 'fs';
import path from 'path';

async function main() {
  try {
    console.log('Starting product reset and add...');

    // Step 1: Delete all existing products
    console.log('Deleting all existing products...');
    // Disable foreign key checks temporarily
    await query('SET FOREIGN_KEY_CHECKS = 0');
    // Delete order items first
    await query('DELETE FROM order_items');
    // Delete products
    await query('DELETE FROM products');
    // Re-enable foreign key checks
    await query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('All products deleted successfully');

    // Step 2: Copy images from laptop images/1 to public/uploads
    console.log('Copying images...');
    const sourceDir = path.join(process.cwd(), 'laptop images', '1');
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');

    // Ensure upload directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const imageFiles = ['1.png', '2.png', '3.png'];
    const uploadedImageUrls: string[] = [];

    for (const imageFile of imageFiles) {
      const sourcePath = path.join(sourceDir, imageFile);
      if (fs.existsSync(sourcePath)) {
        // Generate unique filename
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(7);
        const ext = path.extname(imageFile);
        const filename = `${timestamp}-${randomStr}${ext}`;
        const destPath = path.join(uploadDir, filename);

        // Copy file
        fs.copyFileSync(sourcePath, destPath);
        uploadedImageUrls.push(`/uploads/${filename}`);
        console.log(`Copied ${imageFile} to ${filename}`);
      } else {
        console.warn(`Image file not found: ${sourcePath}`);
      }
    }

    // Step 3: Add the new product
    console.log('Adding new product...');
    const productName = 'HP Renewed - ProBook 640 G3 Laptop';
    const slug = productName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    const productData = {
      name: productName,
      price_aed: 0, // You may want to set a price
      price_usd: 0, // You may want to set a price
      brand: 'HP',
      model_number: 'ProBook 640 G3',
      image_url: uploadedImageUrls[0] || null,
      description: 'Renewed HP ProBook 640 G3 Laptop with 14-Inch Full HD Display, Core i7-7th Gen/Dual Core, 8GB RAM, 256GB SSD, Windows 10 Pro, Intel HD Graphics 620, English Black',
      processor: 'Core i7-7th Gen/Dual Core, 2.4 GHz',
      ram: '8 GB',
      storage: '256 GB SSD',
      screen: '14 in',
      gpu: 'Intel HD 620',
      battery: '2 Hours',
      weight: null,
      os: 'Windows 10 Pro',
      display: '14-Inch Full HD Display (1920x1080)',
      keyboard: 'English',
      webcam: null,
      audio: null,
      ports: JSON.stringify({
        hdmi: true,
        usb: 'Multiple ports available'
      }),
      connectivity: JSON.stringify({
        type: 'HDMI',
        wifi: true,
        bluetooth: true
      }),
      features: JSON.stringify([
        'Renewed Condition',
        'Full HD Display',
        'SSD Storage',
        'Windows 10 Pro',
        'Intel HD Graphics 620',
        'English Keyboard',
        'Grade: Max'
      ]),
      gallery: JSON.stringify(
        uploadedImageUrls.map(url => ({
          url,
          type: 'image' as const
        }))
      ),
      variants: null,
      category_id: null,
      stock_quantity: 1,
      low_stock_threshold: 10,
      discount_percentage: 0,
      discount_start_date: null,
      discount_end_date: null,
      meta_title: productName,
      meta_description: 'Renewed HP ProBook 640 G3 Laptop - 14" Full HD, Core i7, 8GB RAM, 256GB SSD, Windows 10 Pro',
      slug: slug
    };

    const result = await query(
      `INSERT INTO products (
        name, price_aed, price_usd, brand, model_number, image_url, description,
        processor, ram, storage, screen, gpu, battery, weight, os,
        display, keyboard, webcam, audio, ports, connectivity, features, gallery, variants,
        category_id, stock_quantity, low_stock_threshold, discount_percentage,
        discount_start_date, discount_end_date, meta_title, meta_description, slug
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        productData.name,
        productData.price_aed,
        productData.price_usd,
        productData.brand,
        productData.model_number,
        productData.image_url,
        productData.description,
        productData.processor,
        productData.ram,
        productData.storage,
        productData.screen,
        productData.gpu,
        productData.battery,
        productData.weight,
        productData.os,
        productData.display,
        productData.keyboard,
        productData.webcam,
        productData.audio,
        productData.ports,
        productData.connectivity,
        productData.features,
        productData.gallery,
        productData.variants,
        productData.category_id,
        productData.stock_quantity,
        productData.low_stock_threshold,
        productData.discount_percentage,
        productData.discount_start_date,
        productData.discount_end_date,
        productData.meta_title,
        productData.meta_description,
        productData.slug,
      ]
    ) as any;

    console.log(`Product added successfully with ID: ${result.insertId}`);
    console.log('Product reset and add completed successfully!');
    
    process.exit(0);
  } catch (error: any) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();

