import { Product } from './types';

/**
 * Normalize search query to handle common variations and synonyms
 */
export function normalizeSearchQuery(query: string): string {
  let normalized = query.toLowerCase().trim();
  
  // Handle plural/singular variations
  normalized = normalized.replace(/\blaptops\b/g, 'laptop');
  
  // Handle processor variations
  normalized = normalized.replace(/\bcore\s+i(\d+)\b/gi, 'core i$1');
  normalized = normalized.replace(/\bi(\d+)\s+processor\b/gi, 'core i$1');
  normalized = normalized.replace(/\bi(\d+)\s+laptop\b/gi, 'core i$1 laptop');
  
  // Handle generation variations (10th gen, 10th generation, etc.)
  normalized = normalized.replace(/(\d+)(?:th|st|nd|rd)\s+generation/gi, '$1th gen');
  normalized = normalized.replace(/(\d+)(?:th|st|nd|rd)\s+gen/gi, '$1th gen');
  
  return normalized;
}

/**
 * Check if a product matches a search query
 * Handles technical specifications and common laptop queries
 */
export function matchesSearchQuery(product: Product, query: string): boolean {
  if (!query.trim()) return true;
  
  const normalizedQuery = normalizeSearchQuery(query);
  const queryLower = normalizedQuery.toLowerCase();
  
  // Build searchable text from all product fields
  const searchableText = [
    product.name,
    product.brand,
    product.modelNumber,
    product.specs.processor,
    product.specs.ram,
    product.specs.storage,
    product.specs.screen,
    product.specs.gpu,
    product.specs.battery,
    product.specs.os,
    product.specs.display,
    product.specs.keyboard,
    product.specs.weight,
    ...(Array.isArray(product.specs.features) ? product.specs.features : []),
  ]
    .filter(Boolean)
    .map(s => String(s).toLowerCase())
    .join(' ');
  
  // Handle "laptop" query - match any product (since all are laptops)
  if (queryLower === 'laptop' || queryLower === 'laptops') {
    return true; // All products in this store are laptops
  }
  
  // Handle processor-specific queries
  const processorQueries = [
    /core\s+i(\d+)/i,
    /i(\d+)\s+processor/i,
    /i(\d+)\s+laptop/i,
    /(\d+)(?:th|st|nd|rd)\s+gen/i,
  ];
  
  for (const pattern of processorQueries) {
    const match = queryLower.match(pattern);
    if (match) {
      const processorNum = match[1];
      // Check if product processor contains this number
      if (product.specs.processor?.toLowerCase().includes(processorNum)) {
        return true;
      }
    }
  }
  
  // Handle generation queries (e.g., "10th gen laptop")
  const genMatch = queryLower.match(/(\d+)(?:th|st|nd|rd)\s+gen/i);
  if (genMatch) {
    const genNum = genMatch[1];
    if (product.specs.processor?.toLowerCase().includes(`${genNum}th gen`) ||
        product.specs.processor?.toLowerCase().includes(`${genNum}th-gen`) ||
        product.specs.processor?.toLowerCase().includes(`gen ${genNum}`)) {
      return true;
    }
  }
  
  // Handle RAM queries (e.g., "8gb", "8 gb", "8gb ram")
  const ramMatch = queryLower.match(/(\d+)\s*(?:gb|gigabyte|gigabytes)\s*(?:ram)?/i);
  if (ramMatch) {
    const ramSize = ramMatch[1];
    if (product.specs.ram?.toLowerCase().includes(`${ramSize}gb`) ||
        product.specs.ram?.toLowerCase().includes(`${ramSize} gb`)) {
      return true;
    }
  }
  
  // Handle storage queries (e.g., "256gb", "256 gb", "256gb ssd")
  const storageMatch = queryLower.match(/(\d+)\s*(?:gb|tb|gigabyte|terabyte)\s*(?:ssd|hdd|storage)?/i);
  if (storageMatch) {
    const storageSize = storageMatch[1];
    const storageType = queryLower.includes('ssd') ? 'ssd' : 
                       queryLower.includes('hdd') ? 'hdd' : '';
    const storageText = product.specs.storage?.toLowerCase() || '';
    if (storageText.includes(`${storageSize}gb`) || 
        storageText.includes(`${storageSize} gb`) ||
        storageText.includes(`${storageSize}tb`) ||
        storageText.includes(`${storageSize} tb`)) {
      if (!storageType || storageText.includes(storageType)) {
        return true;
      }
    }
  }
  
  // Handle screen size queries (e.g., "14 inch", "14in", "14 inch laptop")
  const screenMatch = queryLower.match(/(\d+(?:\.\d+)?)\s*(?:inch|in|"|')\s*(?:screen|display)?/i);
  if (screenMatch) {
    const screenSize = screenMatch[1];
    if (product.specs.screen?.toLowerCase().includes(`${screenSize} in`) ||
        product.specs.screen?.toLowerCase().includes(`${screenSize}in`) ||
        product.specs.screen?.toLowerCase().includes(`${screenSize}"`)) {
      return true;
    }
  }
  
  // General text search across all fields
  if (searchableText.includes(queryLower)) {
    return true;
  }
  
  // Partial word matching for better results
  const queryWords = queryLower.split(/\s+/).filter(w => w.length > 2);
  if (queryWords.length > 0) {
    const allWordsMatch = queryWords.every(word => searchableText.includes(word));
    if (allWordsMatch) {
      return true;
    }
  }
  
  return false;
}

