import { GalleryItem } from './types';

/**
 * Utility functions for managing product galleries
 */

/**
 * Create a gallery item for an image
 */
export function createImageGalleryItem(
  id: string,
  imageUrl: string,
  thumbnailUrl?: string,
  alt?: string
): GalleryItem {
  return {
    id,
    type: 'image',
    url: imageUrl,
    thumbnail: thumbnailUrl || imageUrl,
    alt: alt || 'Product image',
  };
}

/**
 * Create a gallery item for a video
 */
export function createVideoGalleryItem(
  id: string,
  videoUrl: string,
  thumbnailUrl?: string,
  alt?: string
): GalleryItem {
  return {
    id,
    type: 'video',
    url: videoUrl,
    thumbnail: thumbnailUrl,
    alt: alt || 'Product video',
  };
}

/**
 * Example: Create a custom gallery for a product
 * 
 * const customGallery: GalleryItem[] = [
 *   createImageGalleryItem('product-1-img-1', 'https://example.com/image1.jpg', 'https://example.com/thumb1.jpg', 'Product front view'),
 *   createImageGalleryItem('product-1-img-2', 'https://example.com/image2.jpg', 'https://example.com/thumb2.jpg', 'Product side view'),
 *   createVideoGalleryItem('product-1-video-1', 'https://example.com/video.mp4', 'https://example.com/video-thumb.jpg', 'Product demo video'),
 * ];
 */

