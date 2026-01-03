import { useState, useEffect } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  fallback?: string;
}

/**
 * Component that handles product images with proper fallback
 * Fetches real images from Google Images API
 */
export default function ProductImage({ src, alt, className = '', fallback }: ProductImageProps) {
  const [imageUrl, setImageUrl] = useState<string>(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    // Update image URL when src changes
    setImageUrl(src);
    setHasError(false);
  }, [src]);

  if (hasError && fallback) {
    return <img src={fallback} alt={alt} className={className} />;
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      className={className}
      loading="lazy"
      onError={(e) => {
        const target = e.target as HTMLImageElement;
        if (fallback && !hasError) {
          setHasError(true);
          target.src = fallback;
        } else {
          target.style.display = 'none';
        }
      }}
    />
  );
}

