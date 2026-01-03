import Papa from 'papaparse';
import fs from 'fs';
import path from 'path';
import { Product, GalleryItem } from './types';
import { extractAdditionalDetails } from './product-enrichment';
import { generateRealProductGallery } from './image-fetcher';
import { fetchBrandSpecifications } from './brand-specs';
import { getProductMedia, generateProductGallery } from './product-images';

export function parseProductName(name: string): { brand: string; specs: Product['specs'] } {
  const brands = ['Dell', 'HP', 'Lenovo', 'ASUS', 'MacBook', 'Apple', 'Acer', 'MSI', 'Razer', 'Samsung', 'LG', 'Huawei', 'Xiaomi'];
  let brand = 'Other';
  
  for (const b of brands) {
    if (name.includes(b)) {
      brand = b;
      break;
    }
  }

  const specs: Product['specs'] = {
    features: [],
  };

  // Extract processor - improved to handle formats like "i7-12th", "i7 12th", "i7-1265U", etc.
  const processorPatterns = [
    /(i\d+)[\s-]*(\d+)(?:th|rd|nd|st|gen)?/i,  // i7-12th, i7 12th, i7-12th gen
    /(i\d+)[\s-]*(\d+[A-Z]?)/i,                // i7-1265U, i5-1240P
    /(i\d+|Celeron|M1|M\d+|Ryzen\s*\d+|AMD\s*Ryzen)/i,  // i7, Celeron, M1, Ryzen 5, etc.
  ];
  
  for (const pattern of processorPatterns) {
    const match = name.match(pattern);
    if (match) {
      if (match[2]) {
        // Has generation number
        specs.processor = `${match[1]}-${match[2]}${match[0].includes('th') || match[0].includes('gen') ? 'th Gen' : ''}`.trim();
      } else {
        specs.processor = match[0].trim();
      }
      break;
    }
  }

  // Extract RAM - handles formats like "16GB", "16 GB", "16GB RAM"
  const ramMatch = name.match(/(\d+)\s*GB(?:\s+RAM)?/i);
  if (ramMatch) {
    specs.ram = `${ramMatch[1]}GB`;
  }

  // Extract storage - handles formats like "512GB SSD", "1TB SSD", "256GB HDD", "512GB", "512 GB SSD"
  // First try to match with storage type (SSD, HDD, etc.)
  const storageWithTypeMatch = name.match(/(\d+)\s*(GB|TB)\s+(SSD|HDD|NVMe|M\.2|M2|PCIe)/i);
  if (storageWithTypeMatch) {
    specs.storage = `${storageWithTypeMatch[1]}${storageWithTypeMatch[2]} ${storageWithTypeMatch[3]}`;
  } else {
    // Try to match just size, then look for type elsewhere in the name
    const storageSizeMatch = name.match(/(\d+)\s*(GB|TB)(?!\s*(?:RAM|Memory))/i);
    if (storageSizeMatch) {
      const storageTypeMatch = name.match(/(SSD|HDD|NVMe|M\.2|M2|PCIe)/i);
      if (storageTypeMatch) {
        specs.storage = `${storageSizeMatch[1]}${storageSizeMatch[2]} ${storageTypeMatch[1]}`;
      } else {
        // Just size without type
        specs.storage = `${storageSizeMatch[1]}${storageSizeMatch[2]}`;
      }
    }
  }

  // Extract screen size - handles formats like "13.3"", "15.6 inches"
  const screenMatch = name.match(/(\d+(?:\.\d+)?)\s*(?:[""]|inch|inches)/i);
  if (screenMatch) {
    specs.screen = `${screenMatch[1]}"`;
  }

  // Extract GPU - handles formats like "4GB GPU", "RTX 3060", "GTX 1650"
  const gpuPatterns = [
    /(\d+GB)\s+GPU/i,
    /(RTX\s*\d+|GTX\s*\d+|Radeon\s*RX\s*\d+)/i,
    /(NVIDIA\s*[A-Z0-9]+|AMD\s*[A-Z0-9]+)/i,
  ];
  
  for (const pattern of gpuPatterns) {
    const match = name.match(pattern);
    if (match) {
      specs.gpu = match[0].trim();
      break;
    }
  }

  // Extract features - improved to handle "Touch" as standalone word
  const nameLower = name.toLowerCase();
  const nameWords = nameLower.split(/[\s\/–-]+/);
  
  // Touch Screen detection - check for "touch", "touchscreen", "touch screen"
  if (nameWords.includes('touch') || nameLower.includes('touchscreen') || nameLower.includes('touch screen')) {
    specs.features!.push('Touch Screen');
  }
  
  // 2-in-1 detection
  if (name.includes('2-in-1') || nameLower.includes('2in1')) {
    specs.features!.push('2-in-1');
  }
  
  // Touch Bar detection
  if (name.includes('Touch Bar')) {
    specs.features!.push('Touch Bar');
  }
  
  // Monitor detection
  if (name.includes('Monitor')) {
    specs.features!.push('Monitor');
  }

  return { brand, specs };
}

/**
 * Extract model number from product name (e.g., "7390" from "Latitude 7390 2-in-1")
 */
export function extractModelNumber(name: string, brand: string): string | undefined {
  const nameLower = name.toLowerCase();
  const brandLower = brand.toLowerCase();
  
  // Remove brand name from the start
  let modelName = name.replace(new RegExp(`^${brand}\\s*`, 'i'), '').trim();
  
  // Try to extract model number patterns
  // Pattern 1: Numbers after brand (e.g., "Latitude 7390" -> "7390")
  const modelMatch1 = modelName.match(/^[A-Za-z\s-]*?(\d{3,}[A-Z0-9-]*)/);
  if (modelMatch1) {
    return modelMatch1[1].toLowerCase();
  }
  
  // Pattern 2: Common model patterns (XPS 13, ThinkPad X1, etc.)
  const modelMatch2 = modelName.match(/(?:xps|thinkpad|pavilion|envy|spectre|zenbook|vivobook|legion|ideapad|yoga|predator|nitro|swift|aspire)\s+([A-Z0-9]+)/i);
  if (modelMatch2) {
    return modelMatch2[1].toLowerCase();
  }
  
  // Pattern 3: Any 4+ digit number
  const modelMatch3 = modelName.match(/(\d{4,})/);
  if (modelMatch3) {
    return modelMatch3[1];
  }
  
  return undefined;
}

/**
 * Group products by model number and return products with variants
 */
export function groupProductsByModel(products: Product[]): Map<string, Product[]> {
  const modelMap = new Map<string, Product[]>();
  
  products.forEach(product => {
    const modelNumber = extractModelNumber(product.name, product.brand);
    if (modelNumber) {
      if (!modelMap.has(modelNumber)) {
        modelMap.set(modelNumber, []);
      }
      modelMap.get(modelNumber)!.push(product);
    }
  });
  
  return modelMap;
}

/**
 * Get main product and variants for a model
 */
export function getProductWithVariants(product: Product, allProducts: Product[]): { main: Product; variants: Product[] } {
  const modelNumber = extractModelNumber(product.name, product.brand);
  
  if (!modelNumber) {
    return { main: product, variants: [] };
  }
  
  const variants = allProducts.filter(p => {
    const pModel = extractModelNumber(p.name, p.brand);
    return pModel === modelNumber && p.id !== product.id;
  });
  
  // Sort variants by price (lowest first)
  variants.sort((a, b) => (a.price || 0) - (b.price || 0));
  
  return { main: product, variants };
}

/**
 * Calculate USD price based on product type and AED price
 */
export function calculateUSDPrice(name: string, priceAED: number, brand?: string): number {
  const nameLower = name.toLowerCase();
  const brandLower = (brand || '').toLowerCase();
  const basePrice = priceAED / 3.6;

  // Laptop brands
  const laptopBrands = ['dell', 'hp', 'lenovo', 'asus', 'macbook', 'apple', 'acer', 'msi', 'razer', 'samsung', 'lg', 'huawei', 'xiaomi'];
  const isLaptopBrand = laptopBrands.some(b => brandLower.includes(b));
  
  // Check for laptop-related keywords
  const hasLaptopKeyword = nameLower.includes('laptop') || 
                           nameLower.includes('macbook') || 
                           nameLower.includes('notebook') ||
                           nameLower.includes('thinkpad') ||
                           nameLower.includes('xps') ||
                           nameLower.includes('inspiron') ||
                           nameLower.includes('pavilion') ||
                           nameLower.includes('envy') ||
                           nameLower.includes('spectre') ||
                           nameLower.includes('zenbook') ||
                           nameLower.includes('vivobook') ||
                           nameLower.includes('rog') ||
                           nameLower.includes('legion') ||
                           nameLower.includes('ideapad') ||
                           nameLower.includes('yoga') ||
                           nameLower.includes('predator') ||
                           nameLower.includes('nitro') ||
                           nameLower.includes('swift') ||
                           nameLower.includes('aspire');

  // Laptops: USD = (AED/3.6) + 70
  if (isLaptopBrand || hasLaptopKeyword) {
    return basePrice + 70;
  }

  // Monitors: USD = (AED/3.6) + 20 + (AED * 0.1)
  if (nameLower.includes('monitor') || nameLower.includes('display')) {
    return basePrice + 20 + (priceAED * 0.1);
  }

  // Phones: USD = (AED/3.6) + 33 + (AED * 0.1)
  if (nameLower.includes('phone') || nameLower.includes('mobile') || nameLower.includes('smartphone') ||
      nameLower.includes('iphone') || nameLower.includes('galaxy') || nameLower.includes('pixel')) {
    return basePrice + 33 + (priceAED * 0.1);
  }

  // Default: Use original conversion (for other electronics)
  return basePrice;
}

/**
 * Generate gallery items for a product
 * 
 * To customize with your own images/videos:
 * 1. Replace placeholder URLs with your actual image/video URLs
 * 2. Or modify this function to load from a database/API
 * 3. See lib/gallery-utils.ts for helper functions
 */
/**
 * Fetch product image URL by searching for product name
 * Uses Unsplash - no API keys required, simple and free
 * Returns immediately without network call
 */
function fetchProductImageUrl(productName: string): string {
  // Use Unsplash Source API - free, no API key needed
  // Returns URL immediately, no async call needed
  return `https://source.unsplash.com/800x600/?${encodeURIComponent(productName)}`;
}

/**
 * Generate gallery with product images
 * Uses the same search method - no API keys required
 * Returns immediately without network calls
 */
function generateGallery(product: Product, mainImageUrl: string): GalleryItem[] {
  const gallery: GalleryItem[] = [];
  const productName = product.name.split('–')[0].trim();
  
  // Use main image as first gallery item
  gallery.push({
    id: `${product.id}-image-0`,
    type: 'image',
    url: mainImageUrl,
    thumbnail: mainImageUrl,
    alt: `${product.name} - Main Image`,
  });

  // Generate 4 more images using Unsplash (free, no API key needed)
  // Each image uses a different seed based on product ID and index
  for (let i = 1; i < 5; i++) {
    const seed = `${product.id}-${i}`.replace(/[^a-z0-9]/gi, '');
    const imageUrl = `https://source.unsplash.com/800x600/?${encodeURIComponent(productName)}&sig=${seed}`;
    
    gallery.push({
      id: `${product.id}-image-${i}`,
      type: 'image',
      url: imageUrl,
      thumbnail: imageUrl,
      alt: `${product.name} - Image ${i + 1}`,
    });
  }
  
  return gallery;
}

export async function getAllProducts(): Promise<Product[]> {
  const filePath = path.join(process.cwd(), 'products_prices.csv');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  
  const parsed = Papa.parse(fileContents, {
    header: true,
    skipEmptyLines: true,
  });

  const products: Product[] = [];
  const seen = new Set<string>();

  // Process products and fetch images
  for (const row of parsed.data as any[]) {
    if (!row.Product || !row['Price (AED)']) continue;

    const name = row.Product.trim();
    const priceAED = parseFloat(row['Price (AED)']);

    if (isNaN(priceAED)) continue;

    // Parse brand first to help with price calculation
    const { brand, specs } = parseProductName(name);

    // Filter out laptops with price less than 360 AED
    const nameLower = name.toLowerCase();
    const brandLower = brand.toLowerCase();
    const laptopBrands = ['dell', 'hp', 'lenovo', 'asus', 'macbook', 'apple', 'acer', 'msi', 'razer', 'samsung', 'lg', 'huawei', 'xiaomi'];
    const isLaptopBrand = laptopBrands.some(b => brandLower.includes(b));
    const hasLaptopKeyword = nameLower.includes('laptop') || 
                             nameLower.includes('macbook') || 
                             nameLower.includes('notebook') ||
                             nameLower.includes('thinkpad') ||
                             nameLower.includes('xps') ||
                             nameLower.includes('inspiron') ||
                             nameLower.includes('pavilion') ||
                             nameLower.includes('envy') ||
                             nameLower.includes('spectre') ||
                             nameLower.includes('zenbook') ||
                             nameLower.includes('vivobook') ||
                             nameLower.includes('rog') ||
                             nameLower.includes('legion') ||
                             nameLower.includes('ideapad') ||
                             nameLower.includes('yoga') ||
                             nameLower.includes('predator') ||
                             nameLower.includes('nitro') ||
                             nameLower.includes('swift') ||
                             nameLower.includes('aspire');
    const hasLaptopSpecs = !!(specs.processor && specs.ram && specs.storage);
    const isLaptop = isLaptopBrand || hasLaptopKeyword || hasLaptopSpecs;

    // Skip laptops with price less than 360 AED
    if (isLaptop && priceAED < 360) {
      continue;
    }

    // Calculate USD price using the new formula based on product type (with brand info)
    const priceUSD = calculateUSDPrice(name, priceAED, brand);

    // Create unique ID
    const baseId = `${name}-${priceAED}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    let id = baseId;
    let counter = 1;
    while (seen.has(id)) {
      id = `${baseId}-${counter}`;
      counter++;
    }
    seen.add(id);

    const baseProduct: Product = {
      id,
      name,
      price: priceUSD,
      brand,
      specs,
    };

    // Extract additional details
    const additionalDetails = extractAdditionalDetails(baseProduct);

    const product: Product = {
      ...baseProduct,
      specs: {
        ...specs,
        ...additionalDetails,
      },
    };

    // Note: Brand specifications fetching disabled for performance
    // It was causing slow loading. Can be enabled later as background process
    // const brandSpecs = await fetchBrandSpecifications(product);

    // Check for product-specific media first
    const specificMedia = getProductMedia(product);
    
    if (specificMedia && specificMedia.images.length > 0) {
      // Use product-specific images
      product.image = specificMedia.images[0];
      product.gallery = generateProductGallery(product, specificMedia);
    } else {
      // Fallback to general image search
      const productName = product.name.split('–')[0].trim();
      const searchQuery = `${product.brand} ${productName} laptop`;
      const imageUrl = fetchProductImageUrl(searchQuery);
      product.image = imageUrl;
      
      // Generate gallery with product images (instant - just generates URLs)
      product.gallery = generateGallery(product, imageUrl);
    }

    products.push(product);
  }

  // Group products by model and keep only one main product per model
  // Variants will be stored in the main product
  const modelMap = groupProductsByModel(products);
  const groupedProducts: Product[] = [];
  const processedModels = new Set<string>();

  products.forEach(product => {
    const modelNumber = product.modelNumber;
    
    if (!modelNumber) {
      // No model number, add as-is
      groupedProducts.push(product);
      return;
    }

    if (processedModels.has(modelNumber)) {
      // This model already processed, skip (it's a variant)
      return;
    }

    // Get all variants for this model
    const variants = products.filter(p => 
      p.modelNumber === modelNumber && p.id !== product.id
    );

    if (variants.length > 0) {
      // Add variants to main product
      product.variants = variants.sort((a, b) => (a.price || 0) - (b.price || 0));
    }

    groupedProducts.push(product);
    processedModels.add(modelNumber);
  });

  return groupedProducts;
}

export async function getProductById(id: string): Promise<Product | undefined> {
  const products = await getAllProducts();
  return products.find(p => p.id === id);
}

export async function getProductsByBrand(brand: string): Promise<Product[]> {
  const products = await getAllProducts();
  return products.filter(p => p.brand === brand);
}

export async function getRelatedProducts(productId: string, limit: number = 4): Promise<Product[]> {
  const products = await getAllProducts();
  const currentProduct = products.find(p => p.id === productId);
  
  if (!currentProduct) return [];
  
  // Get products from same brand first, then similar price range
  const sameBrand = products.filter(
    p => p.id !== productId && p.brand === currentProduct.brand
  );
  
  const priceRange = (currentProduct.price || 0) * 0.3; // ±30% price range
  const similarPrice = products.filter(
    p => p.id !== productId &&
    Math.abs((p.price || 0) - (currentProduct.price || 0)) <= priceRange
  );
  
  // Combine and deduplicate
  const related = [...sameBrand, ...similarPrice]
    .filter((p, index, self) => self.findIndex(pr => pr.id === p.id) === index)
    .slice(0, limit);
  
  return related;
}

