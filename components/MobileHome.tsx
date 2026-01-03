import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '../lib/types';
import ProductCard from './ProductCard';
import SpecialOffer from './SpecialOffer';
import HeroSlider from './HeroSlider';

const electronicsCategories = [
  { name: 'Laptops', icon: '💻', slug: 'laptops' },
  { name: 'Mobile Phones', icon: '📱', slug: 'mobile-phones' },
  { name: 'Headphones', icon: '🎧', slug: 'headphones' },
  { name: 'Smart Watches', icon: '⌚', slug: 'smart-watches' },
  { name: 'Monitors', icon: '🖥️', slug: 'monitors' },
  { name: 'Tablets', icon: '📱', slug: 'tablets' },
];

export default function MobileHome() {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [displayedProducts, setDisplayedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [offerSettings, setOfferSettings] = useState<{
    productId?: string;
    discountPercentage?: number;
    title?: string;
    description?: string;
  }>({});
  const productsPerPage = 8;

  useEffect(() => {
    // Fetch offer settings
    fetch('/api/offer')
      .then(res => res.json())
      .then(data => {
        if (data.productId || data.discountPercentage) {
          setOfferSettings(data);
        }
      })
      .catch(err => {
        console.error('Error fetching offer settings:', err);
      });

    // Fetch products
    fetch('/api/products')
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then((products: Product[]) => {
        if (Array.isArray(products)) {
          setAllProducts(products);
          // Initial load - show first page
          setDisplayedProducts(products.slice(0, productsPerPage));
          setHasMore(products.length > productsPerPage);
        } else {
          setAllProducts([]);
          setDisplayedProducts([]);
          setHasMore(false);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching products:', err);
        setAllProducts([]);
        setDisplayedProducts([]);
        setHasMore(false);
        setLoading(false);
      });
  }, []);

  const loadMoreProducts = useCallback(() => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    
    // Simulate slight delay for better UX
    setTimeout(() => {
      setDisplayedProducts(prev => {
        const nextPage = prev.length + productsPerPage;
        const nextProducts = allProducts.slice(0, nextPage);
        setHasMore(nextPage < allProducts.length);
        setLoadingMore(false);
        return nextProducts;
      });
    }, 500);
  }, [loadingMore, hasMore, loading, allProducts]);

  useEffect(() => {
    if (loading || !hasMore) return;

    const handleScroll = () => {
      if (loadingMore) return;

      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const clientHeight = document.documentElement.clientHeight;

      // Load more when user is 300px from bottom
      if (scrollTop + clientHeight >= scrollHeight - 300) {
        loadMoreProducts();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loading, loadingMore, hasMore, loadMoreProducts]);

  return (
    <div className="md:hidden">
      {/* Header */}
      <div className="bg-white px-4 py-3 flex items-center justify-between sticky top-0 z-40 border-b">
        <Link href="/" className="flex items-center space-x-2">
          <Image 
            src="/LOGO.png" 
            alt="Tneen" 
            width={100} 
            height={32} 
            className="h-8 w-auto"
            style={{ width: 'auto', height: '32px' }}
            unoptimized
          />
        </Link>
        <div className="flex items-center space-x-4">
          <Link href="/search" className="text-gray-700">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Hero Slider */}
      <div className="mt-4">
        <HeroSlider />
      </div>

      {/* Special Offer Section */}
      {offerSettings.productId && (
        <div className="px-4 mt-6">
          <SpecialOffer 
            productId={offerSettings.productId}
            discountPercentage={offerSettings.discountPercentage || 25}
            offerTitle={offerSettings.title}
            offerDescription={offerSettings.description}
          />
        </div>
      )}

      {/* Categories Section */}
      <section className="px-4 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Categories</h2>
          <Link href="/categories" className="text-primary-600 text-sm font-medium">
            SEE ALL
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {electronicsCategories.slice(0, 4).map((category) => (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="flex flex-col items-center"
            >
              <div className="w-16 h-16 bg-white rounded-xl shadow-sm flex items-center justify-center mb-2">
                <span className="text-3xl">{category.icon}</span>
              </div>
              <span className="text-xs text-center text-gray-700">{category.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Products Section with Infinite Scroll */}
      <section className="px-4 mt-6 mb-20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Latest Products</h2>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm p-3 animate-pulse">
                <div className="bg-gray-200 h-32 rounded-lg mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4">
              {displayedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            
            {/* Loading More Indicator */}
            {loadingMore && (
              <div className="grid grid-cols-2 gap-4 mt-4">
                {[...Array(4)].map((_, i) => (
                  <div key={`loading-${i}`} className="bg-white rounded-xl shadow-sm p-3 animate-pulse">
                    <div className="bg-gray-200 h-32 rounded-lg mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            )}
            
            {/* End of List Indicator */}
            {!hasMore && displayedProducts.length > 0 && (
              <div className="text-center py-8 text-gray-500">
                <p>You've reached the end of the list</p>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

