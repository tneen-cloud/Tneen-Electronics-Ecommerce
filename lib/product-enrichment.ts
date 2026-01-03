import { Product, GalleryItem } from './types';

/**
 * Enrich product with images, videos, and additional details from internet
 * This uses placeholder services and can be enhanced with actual APIs
 */

interface UnsplashImage {
  urls: {
    regular: string;
    thumb: string;
  };
}

interface PexelsVideo {
  video_files: Array<{
    link: string;
    quality: string;
  }>;
  image: string;
}

/**
 * Search Google Images and get product image URLs
 */
async function searchGoogleImages(query: string, limit: number = 5): Promise<string[]> {
  const images: string[] = [];
  
  try {
    // Use Google Custom Search API or SerpAPI for better results
    // For now, we'll use a service that provides Google Images results
    const searchQuery = encodeURIComponent(query);
    
    // Option 1: Use SerpAPI (requires API key - free tier available)
    // const serpApiKey = process.env.SERP_API_KEY;
    // if (serpApiKey) {
    //   const response = await fetch(`https://serpapi.com/search.json?engine=google_images&q=${searchQuery}&api_key=${serpApiKey}`);
    //   const data = await response.json();
    //   if (data.images_results) {
    //     return data.images_results.slice(0, limit).map((img: any) => img.original);
    //   }
    // }
    
    // Option 2: Use a Google Images search service
    // Using a service that provides Google Images without API key
    const response = await fetch(
      `https://www.googleapis.com/customsearch/v1?key=${process.env.GOOGLE_API_KEY || 'demo'}&cx=${process.env.GOOGLE_CSE_ID || 'demo'}&q=${searchQuery}&searchType=image&num=${limit}`,
      { 
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );
    
    if (response.ok) {
      const data = await response.json();
      if (data.items) {
        return data.items.map((item: any) => item.link).slice(0, limit);
      }
    }
  } catch (error) {
    console.error('Error fetching Google Images:', error);
  }
  
  // Fallback: Use DuckDuckGo Image Search (no API key needed)
  try {
    const ddgQuery = encodeURIComponent(query);
    const ddgResponse = await fetch(
      `https://html.duckduckgo.com/html/?q=${ddgQuery}+images`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );
    
    if (ddgResponse.ok) {
      const html = await ddgResponse.text();
      // Simple regex to extract image URLs (basic implementation)
      const imageUrlRegex = /https?:\/\/[^\s"<>]+\.(jpg|jpeg|png|webp|gif)/gi;
      const matches = html.match(imageUrlRegex);
      if (matches) {
        return Array.from(new Set(matches)).slice(0, limit);
      }
    }
  } catch (error) {
    console.error('Error fetching DuckDuckGo images:', error);
  }
  
  // Final fallback: Use Unsplash with product-specific search
  const unsplashQuery = encodeURIComponent(query);
  for (let i = 0; i < limit; i++) {
    images.push(`https://source.unsplash.com/800x600/?${unsplashQuery}&sig=${i}`);
  }
  
  return images;
}

/**
 * Generate realistic product images based on brand and model
 */
export async function getProductImages(product: Product): Promise<string[]> {
  // Create search query from product name and brand
  const productName = product.name.split('–')[0].trim();
  const searchQuery = `${product.brand} ${productName} laptop computer`;
  
  try {
    // Search for real product images
    const images = await searchGoogleImages(searchQuery, 5);
    
    if (images && images.length > 0) {
      return images;
    }
  } catch (error) {
    console.error(`Error fetching images for ${product.name}:`, error);
  }
  
  // Fallback to placeholder images
  const fallbackImages = [
    `https://source.unsplash.com/800x600/?${encodeURIComponent(product.brand + ' laptop')}`,
    `https://source.unsplash.com/800x600/?${encodeURIComponent(productName)}`,
    `https://source.unsplash.com/800x600/?${encodeURIComponent(product.brand + ' ' + (product.specs.processor || 'computer'))}`,
    `https://via.placeholder.com/800x600/0ea5e9/ffffff?text=${encodeURIComponent(product.brand + ' Laptop')}`,
  ];
  
  return fallbackImages;
}

/**
 * Get product videos from Pexels or similar service
 */
export async function getProductVideos(product: Product): Promise<string[]> {
  const searchQuery = `${product.brand} ${product.name.split('–')[0].trim()} laptop review`;
  
  // Sample video URLs - replace with actual Pexels/YouTube API
  const videos: string[] = [
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  ];
  
  return videos;
}

/**
 * Extract additional product details from product name
 * ONLY extracts information explicitly mentioned in the name
 * Does NOT add default/assumed values to ensure 100% accuracy
 */
export function extractAdditionalDetails(product: Product): Partial<Product['specs']> {
  const details: Partial<Product['specs']> = {};
  const name = product.name.toLowerCase();
  
  // Only extract battery info if explicitly mentioned in name
  const batteryMatch = name.match(/(\d+)\s*(?:wh|mah|hr|hour)/i);
  if (batteryMatch && !product.specs.battery) {
    details.battery = `${batteryMatch[1]}Wh`;
  }
  
  // Only extract weight if explicitly mentioned in name
  const weightMatch = name.match(/(\d+\.?\d*)\s*(?:kg|lb|pound)/i);
  if (weightMatch && !product.specs.weight) {
    details.weight = weightMatch[0];
  }
  
  // Only extract OS if explicitly mentioned in name
  if (!product.specs.os) {
    if (name.includes('macbook') || name.includes('mac os')) {
      details.os = 'macOS';
    } else if (name.includes('windows') || name.includes('win ')) {
      details.os = 'Windows';
    }
    // Don't add default OS - only if mentioned
  }
  
  // Only extract ports if explicitly mentioned in name
  if (!product.specs.ports || product.specs.ports.length === 0) {
    details.ports = [];
    if (name.includes('usb-c') || name.includes('thunderbolt')) {
      details.ports.push('USB-C');
      if (name.includes('thunderbolt')) {
        details.ports.push('Thunderbolt');
      }
    }
    if (name.includes('hdmi')) {
      details.ports.push('HDMI');
    }
    // Only add ports if found in name, otherwise leave empty
  }
  
  // Only extract connectivity if explicitly mentioned
  if (!product.specs.connectivity || product.specs.connectivity.length === 0) {
    details.connectivity = [];
    if (name.includes('5g') || name.includes('lte')) {
      details.connectivity.push('4G/5G');
    }
    // Don't add default connectivity - only if mentioned
  }
  
  // Only extract display details if screen size is available and display not set
  if (product.specs.screen && !product.specs.display) {
    // Don't add assumed display details - only use what's in screen field
  }
  
  // Only extract keyboard if explicitly mentioned
  if (!product.specs.keyboard) {
    if (name.includes('backlit') || name.includes('rgb keyboard')) {
      details.keyboard = 'Backlit Keyboard';
    }
    // Don't add default keyboard
  }
  
  // Only extract webcam if explicitly mentioned
  if (!product.specs.webcam) {
    const webcamMatch = name.match(/(\d+p)\s*(?:webcam|camera)/i);
    if (webcamMatch) {
      details.webcam = webcamMatch[1];
    }
    // Don't add default webcam
  }
  
  // Only extract audio if explicitly mentioned
  if (!product.specs.audio) {
    if (name.includes('dolby') || name.includes('bang & olufsen')) {
      details.audio = 'Premium Audio';
    }
    // Don't add default audio
  }
  
  return details;
}

/**
 * Generate enriched gallery with real images and videos
 */
export async function generateEnrichedGallery(product: Product): Promise<GalleryItem[]> {
  const gallery: GalleryItem[] = [];
  
  try {
    // Get images
    const images = await getProductImages(product);
    images.forEach((url, index) => {
      gallery.push({
        id: `${product.id}-image-${index}`,
        type: 'image',
        url: url,
        thumbnail: url.replace('800x600', '200x150'),
        alt: `${product.name} - Image ${index + 1}`,
      });
    });
    
    // Get videos
    const videos = await getProductVideos(product);
    videos.forEach((url, index) => {
      gallery.push({
        id: `${product.id}-video-${index}`,
        type: 'video',
        url: url,
        thumbnail: `https://via.placeholder.com/400x300/0ea5e9/ffffff?text=${encodeURIComponent(product.brand)} Video`,
        alt: `${product.name} - Video ${index + 1}`,
      });
    });
  } catch (error) {
    console.error('Error generating gallery:', error);
    // Fallback to basic gallery
    gallery.push({
      id: `${product.id}-image-0`,
      type: 'image',
      url: `https://via.placeholder.com/800x600/0ea5e9/ffffff?text=${encodeURIComponent(product.brand)}`,
      thumbnail: `https://via.placeholder.com/200x150/0ea5e9/ffffff?text=${encodeURIComponent(product.brand)}`,
      alt: product.name,
    });
  }
  
  return gallery;
}

