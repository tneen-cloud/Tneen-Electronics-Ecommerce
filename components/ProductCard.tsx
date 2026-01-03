import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Product } from '../lib/types';
import ProductImage from './ProductImage';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const price = product.price || 0;
  const currencySymbol = '$';
  const [isInWishlist, setIsInWishlist] = useState(false);

  useEffect(() => {
    const wishlist = localStorage.getItem('wishlist');
    if (wishlist) {
      const items = JSON.parse(wishlist);
      setIsInWishlist(items.some((p: Product) => p.id === product.id));
    }
  }, [product.id]);

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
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
  const showColors = !isLaptop && 
                     !nameLower.includes('monitor') &&
                     !nameLower.includes('keyboard') &&
                     !nameLower.includes('mouse');
  
  const colors = ['#000000', '#4B5563', '#7C3AED', '#3B82F6', '#1F2937'];

  return (
    <Link href={`/products/${product.id}`}>
      <div className="card h-full flex flex-col cursor-pointer relative group">
        {/* Wishlist Button - Mobile */}
        <button
          onClick={toggleWishlist}
          className="absolute top-2 right-2 z-10 md:hidden p-2 bg-white/80 rounded-full shadow-sm hover:bg-white transition-colors"
        >
          <svg
            className={`w-5 h-5 ${isInWishlist ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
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

        {/* Wishlist Button - Desktop */}
        <button
          onClick={toggleWishlist}
          className="absolute top-2 right-2 z-10 hidden md:block p-2 bg-white/80 rounded-full shadow-sm hover:bg-white transition-colors opacity-0 group-hover:opacity-100"
        >
          <svg
            className={`w-5 h-5 ${isInWishlist ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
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

        <div className="bg-gradient-to-br from-primary-100 to-primary-200 h-32 md:h-48 flex items-center justify-center p-2 md:p-4 relative overflow-hidden">
          {product.image || (product.gallery && product.gallery.length > 0) ? (
            <ProductImage
              src={product.image || (product.gallery && product.gallery[0].url) || ''}
              alt={product.name}
              className="w-full h-full object-contain"
              fallback={`https://via.placeholder.com/800x600/0ea5e9/ffffff?text=${encodeURIComponent(product.brand)}`}
            />
          ) : (
            <div className="text-center">
              <div className="text-2xl md:text-4xl mb-1 md:mb-2">💻</div>
              <div className="text-xs md:text-sm font-semibold text-primary-700">{product.brand}</div>
            </div>
          )}
        </div>
        
        <div className="p-3 md:p-4 flex-1 flex flex-col">
          {/* Color Options - Mobile Only, Only for non-laptop products */}
          {showColors && (
            <div className="md:hidden flex items-center gap-2 mb-2">
              <div className="flex gap-1">
                {colors.slice(0, 3).map((color, idx) => (
                  <div
                    key={idx}
                    className="w-4 h-4 rounded-full border border-gray-300"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <span className="text-xs text-gray-500">All {colors.length} Colors</span>
            </div>
          )}

          <h3 className="font-semibold text-sm md:text-lg mb-2 line-clamp-2 min-h-[2.5rem] md:min-h-[3.5rem]">
            {product.name}
          </h3>
          
          <div className="flex-1 mb-3 md:mb-4 hidden md:block">
            {product.specs.processor && (
              <div className="text-xs md:text-sm text-gray-600 mb-1">
                <span className="font-medium">CPU:</span> {product.specs.processor}
              </div>
            )}
            {product.specs.ram && (
              <div className="text-xs md:text-sm text-gray-600 mb-1">
                <span className="font-medium">RAM:</span> {product.specs.ram}
              </div>
            )}
            {product.specs.storage && (
              <div className="text-xs md:text-sm text-gray-600 mb-1">
                <span className="font-medium">Storage:</span> {product.specs.storage}
              </div>
            )}
            {product.specs.screen && (
              <div className="text-xs md:text-sm text-gray-600 mb-1">
                <span className="font-medium">Screen:</span> {product.specs.screen}
              </div>
            )}
          </div>
          
          <div className="flex flex-col md:flex-row md:items-center md:justify-between pt-3 md:pt-4 border-t gap-2 md:gap-0">
            <div>
              <div className="text-lg md:text-2xl font-bold text-gray-900">
                {currencySymbol} {price.toLocaleString()}
              </div>
              {product.price && (
                <div className="text-xs md:text-sm text-gray-500 line-through">
                  {currencySymbol} {(price * 1.3).toFixed(2)}
                </div>
              )}
            </div>
            <button className="btn-primary text-xs md:text-sm py-1 md:py-1 px-3 md:px-4 hidden md:block">
              View Details
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}

