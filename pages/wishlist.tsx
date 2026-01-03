import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Product } from '../lib/types';
import { removeFromCart } from '../lib/cart';

export default function WishlistPage() {
  const router = useRouter();
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadWishlist = () => {
      const saved = localStorage.getItem('wishlist');
      if (saved) {
        const items = JSON.parse(saved);
        setWishlist(items);
      }
      setLoading(false);
    };
    loadWishlist();
    
    const handleStorageChange = () => loadWishlist();
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const removeFromWishlist = (productId: string) => {
    const updated = wishlist.filter(p => p.id !== productId);
    setWishlist(updated);
    localStorage.setItem('wishlist', JSON.stringify(updated));
  };

  if (loading) {
    return (
      <div className="md:hidden min-h-screen pb-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile View */}
      <div className="md:hidden min-h-screen pb-20">
        {/* Header */}
        <div className="bg-white px-4 py-3 flex items-center justify-between sticky top-0 z-40 border-b">
          <div className="flex items-center space-x-3">
            <button onClick={() => router.back()} className="text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-lg font-bold">Wishlist</h1>
          </div>
        </div>

        {wishlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
            <div className="text-8xl mb-6">💜</div>
            <h2 className="text-2xl font-bold mb-2">Your wishlist is empty</h2>
            <p className="text-gray-600 text-center mb-8">
              Tap heart button to start saving your favorite items.
            </p>
            <Link href="/categories" className="btn-primary w-full max-w-xs">
              Explore Categories
            </Link>
          </div>
        ) : (
          <div className="px-4 py-4 space-y-4">
            {wishlist.map((product) => {
              const price = product.price || 0;
              return (
                <div key={product.id} className="bg-white rounded-xl shadow-sm p-4">
                  <div className="flex gap-4">
                    <Link href={`/products/${product.id}`} className="flex-shrink-0">
                      <div className="w-24 h-24 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center">
                        <span className="text-4xl">💻</span>
                      </div>
                    </Link>
                    <div className="flex-1">
                      <Link href={`/products/${product.id}`}>
                        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                          {product.name}
                        </h3>
                      </Link>
                      <div className="mb-2">
                        <span className="text-lg font-bold text-gray-900">${price.toLocaleString()}</span>
                        {product.price && (
                          <span className="ml-2 text-sm text-gray-500 line-through">
                            ${(price * 1.3).toFixed(2)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 border border-gray-200 rounded-lg px-2 py-1">
                          <button className="text-gray-600">-</button>
                          <span className="px-2 text-sm">1</span>
                          <button className="text-gray-600">+</button>
                        </div>
                        <button
                          onClick={() => removeFromWishlist(product.id)}
                          className="text-red-600"
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop View */}
      <div className="hidden md:block container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Wishlist</h1>
        {wishlist.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">💜</div>
            <h2 className="text-2xl font-bold mb-4">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-8">Start adding products to your wishlist</p>
            <Link href="/products" className="btn-primary">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlist.map(product => (
              <div key={product.id} className="card p-4">
                <Link href={`/products/${product.id}`}>
                  <div className="bg-gradient-to-br from-primary-100 to-primary-200 h-48 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-6xl">💻</span>
                  </div>
                  <h3 className="font-semibold mb-2 line-clamp-2">{product.name}</h3>
                  <div className="text-xl font-bold text-primary-600 mb-4">
                    ${(product.price || 0).toLocaleString()}
                  </div>
                  <button
                    onClick={() => removeFromWishlist(product.id)}
                    className="w-full btn-secondary"
                  >
                    Remove
                  </button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

