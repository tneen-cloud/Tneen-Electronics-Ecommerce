import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Product } from '../lib/types';
import { addToCart } from '../lib/cart';
import ProductSpecificationsTable from './ProductSpecificationsTable';
import ProductCard from './ProductCard';
import ProductVariantSelector from './ProductVariantSelector';

interface MobileProductDetailProps {
  product: Product;
  relatedProducts?: Product[];
  onLoadMoreRelated?: () => void;
  hasMoreRelated?: boolean;
  variants?: Product[];
  onVariantChange?: (variant: Product) => void;
}

export default function MobileProductDetail({ 
  product, 
  relatedProducts = [],
  onLoadMoreRelated,
  hasMoreRelated = false,
  variants = [],
  onVariantChange
}: MobileProductDetailProps) {
  const router = useRouter();
  const [selectedColor, setSelectedColor] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const price = product.price || 0;
  const currencySymbol = '$';
  const originalPrice = price * 1.3;

  // Check if product should show colors (not laptops or laptop-related products)
  // Laptops are identified by: laptop brands, laptop-related keywords, or having laptop specs
  const nameLower = product.name.toLowerCase();
  const brandLower = product.brand.toLowerCase();
  
  // Laptop brands
  const laptopBrands = ['dell', 'hp', 'lenovo', 'asus', 'macbook', 'apple', 'acer', 'msi', 'razer', 'samsung', 'lg', 'huawei', 'xiaomi'];
  
  // Check if it's a laptop brand
  const isLaptopBrand = laptopBrands.some(brand => brandLower.includes(brand));
  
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
  
  // Check if it has laptop specs (processor, RAM, storage typically indicate a laptop)
  const hasLaptopSpecs = !!(product.specs.processor && product.specs.ram && product.specs.storage);
  
  const isLaptop = isLaptopBrand || hasLaptopKeyword || hasLaptopSpecs;
  
  // Only show colors for non-laptop electronics (watches, cases, bands, headphones, etc.)
  const showColors = !isLaptop && !nameLower.includes('monitor');
  
  // Check if product should show sizes
  const showSizes = product.name.toLowerCase().includes('watch') || 
                    product.name.toLowerCase().includes('case') ||
                    product.name.toLowerCase().includes('band');

  const colors = ['#000000', '#4B5563', '#7C3AED', '#3B82F6', '#1F2937'];
  const sizes = ['XS', 'S', 'M', 'L', 'XL'];

  useEffect(() => {
    const wishlist = localStorage.getItem('wishlist');
    if (wishlist) {
      const items = JSON.parse(wishlist);
      setIsInWishlist(items.some((p: Product) => p.id === product.id));
    }
  }, [product.id]);

  const toggleWishlist = () => {
    const wishlist = localStorage.getItem('wishlist');
    let items: Product[] = wishlist ? JSON.parse(wishlist) : [];
    
    if (isInWishlist) {
      items = items.filter(p => p.id !== product.id);
    } else {
      items.push(product);
    }
    
    localStorage.setItem('wishlist', JSON.stringify(items));
    setIsInWishlist(!isInWishlist);
    window.dispatchEvent(new Event('wishlistUpdated'));
  };

  const handleAddToCart = async () => {
    if (quantity > 0) {
      await addToCart(product, quantity);
      setAddedToCart(true);
      setShowNotification(true);
      
      // Hide notification after 4 seconds
      setTimeout(() => {
        setShowNotification(false);
      }, 4000);
      
      // Revert button text after 2 seconds
      setTimeout(() => {
        setAddedToCart(false);
      }, 2000);
      
      window.dispatchEvent(new Event('cartUpdated'));
    }
  };

  const handleBuyNow = async () => {
    if (quantity > 0) {
      await addToCart(product, quantity);
      router.push('/cart');
    }
  };

  const gallery = product.gallery || [];
  const currentImage = gallery[currentImageIndex] || null;

  // Handle swipe gestures for image carousel
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (distance > minSwipeDistance && currentImageIndex < gallery.length - 1) {
      // Swipe left - next image
      setCurrentImageIndex(currentImageIndex + 1);
    } else if (distance < -minSwipeDistance && currentImageIndex > 0) {
      // Swipe right - previous image
      setCurrentImageIndex(currentImageIndex - 1);
    }
  };

  // Infinite scroll for related products
  useEffect(() => {
    if (!onLoadMoreRelated || !hasMoreRelated) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoadingMore) {
          setIsLoadingMore(true);
          onLoadMoreRelated();
          setTimeout(() => setIsLoadingMore(false), 1000);
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current && loadMoreRef.current) {
        observerRef.current.unobserve(loadMoreRef.current);
      }
    };
  }, [onLoadMoreRelated, hasMoreRelated, isLoadingMore]);

  return (
    <div className="md:hidden min-h-screen pb-20">
      {/* Notification Toast */}
      {showNotification && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] bg-white rounded-lg shadow-2xl border border-gray-200 p-4 min-w-[300px] max-w-md animate-slide-down">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-gray-900">Added to Cart</p>
                <p className="text-sm text-gray-600">{product.name}</p>
              </div>
            </div>
            <button
              onClick={() => setShowNotification(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <Link
            href="/cart"
            className="block w-full text-center py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
            onClick={() => setShowNotification(false)}
          >
            View Cart
          </Link>
        </div>
      )}

      {/* Header */}
      <div className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm z-50 px-4 py-3 flex items-center justify-between">
        <button onClick={() => router.back()} className="text-gray-900">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          onClick={toggleWishlist}
          className={`p-2 rounded-full ${isInWishlist ? 'bg-red-50' : 'bg-gray-100'}`}
        >
          <svg
            className={`w-6 h-6 ${isInWishlist ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
            fill={isInWishlist ? 'currentColor' : 'none'}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </button>
      </div>

      {/* Product Image/Video Carousel */}
      <div className="relative mt-16">
        <div 
          ref={carouselRef}
          className="bg-gray-100 h-96 flex items-center justify-center relative overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {currentImage ? (
            currentImage.type === 'image' ? (
              <img
                src={currentImage.url}
                alt={currentImage.alt || product.name}
                className="w-full h-full object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = `https://via.placeholder.com/400x400?text=${encodeURIComponent(product.brand)}`;
                }}
              />
            ) : (
              (() => {
                // Check if it's a YouTube URL
                const isYouTube = currentImage.url.includes('youtube.com') || currentImage.url.includes('youtu.be');
                
                if (isYouTube) {
                  let videoId = '';
                  if (currentImage.url.includes('embed/')) {
                    videoId = currentImage.url.split('embed/')[1]?.split('?')[0] || '';
                  } else if (currentImage.url.includes('watch?v=')) {
                    videoId = currentImage.url.split('watch?v=')[1]?.split('&')[0] || '';
                  } else if (currentImage.url.includes('youtu.be/')) {
                    videoId = currentImage.url.split('youtu.be/')[1]?.split('?')[0] || '';
                  }
                  
                  if (videoId) {
                    return (
                      <iframe
                        src={`https://www.youtube.com/embed/${videoId}`}
                        className="w-full h-full"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={currentImage.alt || product.name}
                      />
                    );
                  }
                }
                
                return (
                  <video
                    src={currentImage.url}
                    controls
                    className="w-full h-full object-contain"
                  >
                    Your browser does not support the video tag.
                  </video>
                );
              })()
            )
          ) : (
            <div className="text-center">
              <div className="text-8xl mb-4">💻</div>
              <div className="text-xl font-semibold text-primary-700">{product.brand}</div>
            </div>
          )}
        </div>
        
        {/* Image/Video Indicators */}
        {gallery.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 bg-black/30 px-3 py-1 rounded-full">
            {gallery.map((item, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentImageIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === currentImageIndex ? 'bg-white w-8' : 'bg-white/50 w-2'
                }`}
              />
            ))}
          </div>
        )}

        {/* Navigation Arrows */}
        {gallery.length > 1 && (
          <>
            {currentImageIndex > 0 && (
              <button
                onClick={() => setCurrentImageIndex(currentImageIndex - 1)}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow-lg"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            {currentImageIndex < gallery.length - 1 && (
              <button
                onClick={() => setCurrentImageIndex(currentImageIndex + 1)}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow-lg"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}
          </>
        )}
      </div>

      {/* Product Details */}
      <div className="px-4 pb-4 bg-white rounded-t-3xl -mt-6 relative z-10">
        {/* Badges */}
        <div className="flex gap-2 mb-3">
          <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
            Top Rated
          </span>
          <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
            Free Shipping (1-10 days)
          </span>
        </div>

        {/* Product Name */}
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h1>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <svg
                key={star}
                className={`w-5 h-5 ${star <= 4 ? 'text-yellow-400 fill-yellow-400' : star === 5 ? 'text-yellow-400 fill-yellow-400 opacity-50' : 'text-gray-300'}`}
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            ))}
          </div>
          <span className="text-sm text-gray-600">4.5 (2,495 reviews)</span>
        </div>

        {/* Variant Selector */}
        {variants && variants.length > 0 && onVariantChange && (
          <div className="mb-4">
            <ProductVariantSelector
              product={product}
              variants={variants}
              onVariantChange={onVariantChange}
            />
          </div>
        )}

        {/* Price */}
        <div className="mb-4">
          <div className="text-3xl font-bold text-gray-900">{currencySymbol} {price.toLocaleString()}</div>
          <div className="text-lg text-gray-500 line-through">{currencySymbol} {originalPrice.toFixed(2)}</div>
        </div>

        {/* Description */}
        <div className="mb-4">
          <p className="text-gray-700 text-sm leading-relaxed">
            {showFullDescription ? (
              <>
                Constructed with high-quality materials, the {product.name} ensures excellent performance and durability. 
                {product.specs.processor && ` Powered by ${product.specs.processor}, `}
                {product.specs.ram && `with ${product.specs.ram} of memory, `}
                {product.specs.storage && `and ${product.specs.storage} storage. `}
                Perfect for both professional work and personal use. The device features modern design elements 
                and cutting-edge technology to meet all your computing needs.
                <button
                  onClick={() => setShowFullDescription(false)}
                  className="text-primary-600 font-medium ml-1"
                >
                  Read less
                </button>
              </>
            ) : (
              <>
                Constructed with high-quality materials, the {product.name} ensures excellent performance and durability. 
                {product.specs.processor && ` Powered by ${product.specs.processor}, `}
                {product.specs.ram && `with ${product.specs.ram} of memory. `}
                Perfect for both professional work and personal use...
                <button
                  onClick={() => setShowFullDescription(true)}
                  className="text-primary-600 font-medium ml-1"
                >
                  Read more
                </button>
              </>
            )}
          </p>
        </div>

        {/* Color Selection */}
        {showColors && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Color</h3>
            <div className="flex gap-3">
              {colors.map((color, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedColor(idx)}
                  className={`w-10 h-10 rounded-full border-2 transition-all ${
                    selectedColor === idx
                      ? 'border-primary-600 ring-2 ring-primary-200'
                      : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Size Selection */}
        {showSizes && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Size</h3>
            <div className="flex gap-2">
              {sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`px-4 py-2 rounded-lg border-2 transition-all ${
                    selectedSize === size
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-white text-gray-900 border-gray-300'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quantity Selection */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Quantity</h3>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setQuantity(Math.max(0, quantity - 1))}
              className="w-10 h-10 rounded-lg border-2 border-gray-300 flex items-center justify-center text-gray-600"
            >
              -
            </button>
            <span className="text-lg font-semibold w-12 text-center">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-10 h-10 rounded-lg border-2 border-gray-300 flex items-center justify-center text-gray-600"
            >
              +
            </button>
          </div>
        </div>

        {/* Shipping Information */}
        <div className="mb-6 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="text-3xl">🚚</div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-gray-900 mb-1">Shipping Information</h3>
              <div className="space-y-1 text-sm text-gray-700">
                <p className="flex items-center gap-2">
                  <span className="font-semibold text-green-600">Free Shipping</span>
                  <span>- 1-10 days delivery</span>
                </p>
                <p className="text-xs text-gray-600">
                  All orders include free shipping with delivery directly to your home address.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Specifications Table */}
        <div className="mb-6">
          <ProductSpecificationsTable product={product} />
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mb-24">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Related Products</h2>
            <div className="grid grid-cols-2 gap-4">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
      key={relatedProduct.id}
      product={relatedProduct}
    />
              ))}
            </div>
            {/* Infinite scroll trigger */}
            {hasMoreRelated && (
              <div ref={loadMoreRef} className="py-4 text-center">
                {isLoadingMore && (
                  <div className="text-gray-500">Loading more products...</div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sticky Action Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-50 md:hidden">
        <div className="flex gap-3">
          <button
            onClick={handleBuyNow}
            disabled={quantity === 0}
            className="flex-1 py-3 px-4 border-2 border-gray-900 rounded-lg font-semibold text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Buy Now
          </button>
          <button
            onClick={handleAddToCart}
            disabled={quantity === 0}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
              addedToCart ? 'bg-green-600 text-white' : 'bg-gray-900 text-white'
            }`}
          >
            {addedToCart ? (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Added to Cart ✓
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Add To Cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

