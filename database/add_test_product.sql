-- Add a test product with $0 price for testing purchases and emails
INSERT INTO products (
  name,
  price_aed,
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
  is_active,
  stock_quantity,
  category_id
) VALUES (
  'Test Product - Free Laptop for Testing',
  '0.00',
  '0.00',
  'Test Brand',
  'TEST-001',
  '/LOGO.png',
  'This is a test product with $0 price for testing the purchase flow, email notifications, and order processing. This product should not be visible to customers in production.',
  'Test Processor i7',
  '16GB',
  '512GB SSD',
  '15.6"',
  'Test GPU',
  TRUE,
  100,
  NULL
);

-- Get the inserted product ID
SELECT id, name, price_usd FROM products WHERE name LIKE 'Test Product%' ORDER BY id DESC LIMIT 1;

