import { Product, GalleryItem } from './types';

/**
 * Product-specific image and video URLs
 * Maps product names/models to their specific media URLs
 */
const productMediaMap: Record<string, { images: string[]; videos?: string[] }> = {
  'latitude-7390-2-in-1': {
    images: [
      'https://product.hstatic.net/1000331874/product/laptop_cu_ha_noi_27daf22dc2c04e6e96360d8bbf5ae9fb.jpg',
      'https://www.cnet.com/a/img/resize/6230226bb4150bc1c04bd686d48bae1c6d8e333e/hub/2018/03/07/d839c3a0-de84-4db5-ac6a-d00104b96321/28-dell-latitude-7390-2-in-1.jpg?auto=webp&fit=crop&height=900&width=1200',
      'https://i.ebayimg.com/images/g/1hYAAOSwErRj6W1j/s-l400.jpg',
    ],
    videos: [
      'https://www.youtube.com/embed/EXlEQCtukdA?si=BflTtu-cTIeh3Xhz',
    ],
  },
  'latitude 7390 2-in-1': {
    images: [
      'https://product.hstatic.net/1000331874/product/laptop_cu_ha_noi_27daf22dc2c04e6e96360d8bbf5ae9fb.jpg',
      'https://www.cnet.com/a/img/resize/6230226bb4150bc1c04bd686d48bae1c6d8e333e/hub/2018/03/07/d839c3a0-de84-4db5-ac6a-d00104b96321/28-dell-latitude-7390-2-in-1.jpg?auto=webp&fit=crop&height=900&width=1200',
      'https://i.ebayimg.com/images/g/1hYAAOSwErRj6W1j/s-l400.jpg',
    ],
    videos: [
      'https://www.youtube.com/embed/EXlEQCtukdA?si=BflTtu-cTIeh3Xhz',
    ],
  },
  'latitude 7390': {
    images: [
      'https://product.hstatic.net/1000331874/product/laptop_cu_ha_noi_27daf22dc2c04e6e96360d8bbf5ae9fb.jpg',
      'https://www.cnet.com/a/img/resize/6230226bb4150bc1c04bd686d48bae1c6d8e333e/hub/2018/03/07/d839c3a0-de84-4db5-ac6a-d00104b96321/28-dell-latitude-7390-2-in-1.jpg?auto=webp&fit=crop&height=900&width=1200',
      'https://i.ebayimg.com/images/g/1hYAAOSwErRj6W1j/s-l400.jpg',
    ],
    videos: [
      'https://www.youtube.com/embed/EXlEQCtukdA?si=BflTtu-cTIeh3Xhz',
    ],
  },
};

/**
 * Get product-specific media URLs if available
 */
export function getProductMedia(product: Product): { images: string[]; videos: string[] } | null {
  const productName = product.name.toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  
  // Try exact match first
  if (productMediaMap[productName]) {
    return {
      images: productMediaMap[productName].images || [],
      videos: productMediaMap[productName].videos || [],
    };
  }
  
  // Try matching by key (normalized)
  for (const [key, media] of Object.entries(productMediaMap)) {
    const normalizedKey = key.toLowerCase().replace(/[^a-z0-9\s-]/g, '');
    const normalizedName = productName.replace(/[^a-z0-9\s-]/g, '');
    
    if (normalizedName.includes(normalizedKey) || normalizedKey.includes(normalizedName)) {
      return {
        images: media.images || [],
        videos: media.videos || [],
      };
    }
  }
  
  return null;
}

/**
 * Generate gallery from product-specific media
 */
export function generateProductGallery(product: Product, specificMedia: { images: string[]; videos: string[] }): GalleryItem[] {
  const gallery: GalleryItem[] = [];
  
  // Add images
  specificMedia.images.forEach((url, index) => {
    gallery.push({
      id: `${product.id}-image-${index}`,
      type: 'image',
      url: url,
      thumbnail: url,
      alt: `${product.name} - Image ${index + 1}`,
    });
  });
  
  // Add videos
  specificMedia.videos.forEach((url, index) => {
    gallery.push({
      id: `${product.id}-video-${index}`,
      type: 'video',
      url: url,
      thumbnail: url, // YouTube URLs will be handled by the gallery component
      alt: `${product.name} - Video ${index + 1}`,
    });
  });
  
  return gallery;
}

