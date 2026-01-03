import { Product, GalleryItem } from './types';

/**
 * Fetch real product images from Google Images using web scraping
 * This uses a simple approach to get product images
 */

/**
 * Search for product images using a search service
 */
export async function fetchProductImages(product: Product): Promise<string[]> {
  const images: string[] = [];
  const productName = product.name.split('–')[0].trim();
  const searchQuery = `${product.brand} ${productName} laptop`;
  
  try {
    // Use a product image search service
    // Method 1: Use Bing Image Search API (free tier available)
    const bingApiKey = process.env.BING_SEARCH_API_KEY;
    if (bingApiKey) {
      const response = await fetch(
        `https://api.bing.microsoft.com/v7.0/images/search?q=${encodeURIComponent(searchQuery)}&count=5&size=Large`,
        {
          headers: {
            'Ocp-Apim-Subscription-Key': bingApiKey
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.value && data.value.length > 0) {
          return data.value.map((item: any) => item.contentUrl);
        }
      }
    }
  } catch (error) {
    console.error('Bing API error:', error);
  }
  
  try {
    // Method 2: Use Unsplash API (free, no key needed for basic usage)
    const unsplashQuery = encodeURIComponent(searchQuery);
    for (let i = 0; i < 5; i++) {
      const imageUrl = `https://source.unsplash.com/800x600/?${unsplashQuery}&sig=${i}`;
      images.push(imageUrl);
    }
    return images;
  } catch (error) {
    console.error('Unsplash error:', error);
  }
  
  // Method 3: Use a Google Images proxy service
  try {
    const googleQuery = encodeURIComponent(searchQuery);
    // Using a service that provides Google Images results
    const response = await fetch(
      `https://www.googleapis.com/customsearch/v1?key=${process.env.GOOGLE_API_KEY || ''}&cx=${process.env.GOOGLE_CSE_ID || ''}&q=${googleQuery}&searchType=image&num=5`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );
    
    if (response.ok) {
      const data = await response.json();
      if (data.items) {
        return data.items.map((item: any) => item.link);
      }
    }
  } catch (error) {
    console.error('Google Images API error:', error);
  }
  
  // Fallback: Generate placeholder URLs with product info
  return [
    `https://source.unsplash.com/800x600/?${encodeURIComponent(product.brand + ' laptop')}`,
    `https://source.unsplash.com/800x600/?${encodeURIComponent(productName)}`,
    `https://source.unsplash.com/800x600/?${encodeURIComponent(product.brand + ' ' + (product.specs.processor || 'computer'))}`,
    `https://source.unsplash.com/800x600/?${encodeURIComponent(product.brand + ' ' + product.specs.ram || 'laptop')}`,
    `https://via.placeholder.com/800x600/0ea5e9/ffffff?text=${encodeURIComponent(product.brand + ' ' + productName)}`,
  ];
}

/**
 * Generate gallery with real product images
 */
export async function generateRealProductGallery(product: Product): Promise<GalleryItem[]> {
  const gallery: GalleryItem[] = [];
  
  try {
    const images = await fetchProductImages(product);
    
    images.forEach((url, index) => {
      gallery.push({
        id: `${product.id}-image-${index}`,
        type: 'image',
        url: url,
        thumbnail: url.replace('800x600', '200x150').replace('source.unsplash.com', 'images.unsplash.com'),
        alt: `${product.name} - Image ${index + 1}`,
      });
    });
  } catch (error) {
    console.error('Error generating real gallery:', error);
    // Fallback
    gallery.push({
      id: `${product.id}-image-0`,
      type: 'image',
      url: `https://source.unsplash.com/800x600/?${encodeURIComponent(product.brand + ' laptop')}`,
      thumbnail: `https://source.unsplash.com/200x150/?${encodeURIComponent(product.brand + ' laptop')}`,
      alt: product.name,
    });
  }
  
  return gallery;
}

