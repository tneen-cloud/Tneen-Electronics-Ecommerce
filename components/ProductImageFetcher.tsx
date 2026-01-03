import { useEffect, useState } from 'react';
import { Product, GalleryItem } from '../lib/types';

interface ProductImageFetcherProps {
  product: Product;
  onImagesFetched: (images: GalleryItem[]) => void;
}

/**
 * Component to fetch real product images from Google Images API
 * This runs on the client side to fetch images asynchronously
 */
export default function ProductImageFetcher({ product, onImagesFetched }: ProductImageFetcherProps) {
  const [imagesLoaded, setImagesLoaded] = useState(false);

  useEffect(() => {
    if (imagesLoaded || !product.gallery || product.gallery.length === 0) return;

    const fetchGoogleImages = async () => {
      try {
        const productName = product.name.split('–')[0].trim();
        const searchQuery = `${product.brand} ${productName} laptop`;
        
        const response = await fetch(`/api/product-images?query=${encodeURIComponent(searchQuery)}`);
        
        if (response.ok) {
          const data = await response.json();
          if (data.images && data.images.length > 0) {
            const newGallery: GalleryItem[] = data.images.slice(0, 5).map((img: any, index: number) => ({
              id: `${product.id}-image-${index}`,
              type: 'image' as const,
              url: img.url,
              thumbnail: img.thumbnail || img.url,
              alt: `${product.name} - Image ${index + 1}`,
            }));
            
            onImagesFetched(newGallery);
            setImagesLoaded(true);
          }
        }
      } catch (error) {
        console.error('Error fetching Google Images:', error);
        // Keep existing gallery if fetch fails
      }
    };

    // Only fetch if we have API keys configured (check via API)
    fetchGoogleImages();
  }, [product, imagesLoaded, onImagesFetched]);

  return null; // This component doesn't render anything
}

