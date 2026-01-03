/**
 * Migration script to import products from CSV to MySQL database
 * Run with: npx ts-node scripts/migrate-products.ts
 */

import * as fs from 'fs';
import * as path from 'path';
import Papa from 'papaparse';
import { query } from '../lib/db';
import { calculateUSDPrice, parseProductName, extractModelNumber } from '../lib/products';

async function migrateProducts() {
  try {
    console.log('Starting product migration...');

    const filePath = path.join(process.cwd(), 'products_prices.csv');
    
    if (!fs.existsSync(filePath)) {
      console.error('CSV file not found:', filePath);
      process.exit(1);
    }

    const fileContents = fs.readFileSync(filePath, 'utf8');
    const parsed = Papa.parse(fileContents, {
      header: true,
      skipEmptyLines: true,
    }) as { data: Array<{ Product?: string; 'Price (AED)'?: string }> };

    console.log(`Found ${parsed.data.length} products in CSV`);

    let imported = 0;
    let skipped = 0;

    for (const row of parsed.data) {
      if (!row.Product || !row['Price (AED)']) {
        skipped++;
        continue;
      }

      const name = row.Product.trim();
      const priceAED = parseFloat(row['Price (AED)']);

      if (isNaN(priceAED)) {
        skipped++;
        continue;
      }

      // Parse product details
      const { brand, specs } = parseProductName(name);
      const modelNumber = extractModelNumber(name, brand);
      const priceUSD = calculateUSDPrice(name, priceAED, brand);

      // Check if product already exists
      const existing = await query(
        'SELECT id FROM products WHERE name = ? AND price_aed = ?',
        [name, priceAED]
      );

      if (Array.isArray(existing) && existing.length > 0) {
        // Update existing product instead of skipping
        await query(
          `UPDATE products SET
            price_usd = ?,
            brand = ?,
            model_number = ?,
            processor = ?,
            ram = ?,
            storage = ?,
            screen = ?,
            gpu = ?,
            features = ?,
            is_active = TRUE
          WHERE id = ?`,
          [
            priceUSD,
            brand,
            modelNumber || null,
            specs.processor || null,
            specs.ram || null,
            specs.storage || null,
            specs.screen || null,
            specs.gpu || null,
            specs.features ? JSON.stringify(specs.features) : null,
            existing[0].id,
          ]
        );
        console.log(`Updated: ${name}`);
        imported++;
        continue;
      }

      // Insert product
      await query(
        `INSERT INTO products (
          name, price_aed, price_usd, brand, model_number,
          processor, ram, storage, screen, gpu,
          features, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          name,
          priceAED,
          priceUSD,
          brand,
          modelNumber || null,
          specs.processor || null,
          specs.ram || null,
          specs.storage || null,
          specs.screen || null,
          specs.gpu || null,
          specs.features ? JSON.stringify(specs.features) : null,
          true,
        ]
      );

      imported++;
      if (imported % 10 === 0) {
        console.log(`Imported ${imported} products...`);
      }
    }

    console.log(`\nMigration complete!`);
    console.log(`Imported: ${imported}`);
    console.log(`Skipped: ${skipped}`);
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
}

migrateProducts();

