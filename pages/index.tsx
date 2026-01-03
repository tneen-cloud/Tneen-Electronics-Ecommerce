import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProductCard from '../components/ProductCard';
import HeroSlider from '../components/HeroSlider';
import MobileHome from '../components/MobileHome';
import SpecialOffer from '../components/SpecialOffer';
import { Product } from '../lib/types';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [offerSettings, setOfferSettings] = useState<{
    productId?: string;
    discountPercentage?: number;
    title?: string;
    description?: string;
  }>({});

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

    // Fetch featured products
    fetch('/api/products')
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then((products: Product[]) => {
        if (Array.isArray(products) && products.length > 0) {
          // Get 8 featured products (mix of different brands and price ranges)
          const shuffled = [...products].sort(() => 0.5 - Math.random());
          setFeaturedProducts(shuffled.slice(0, 8));
        } else {
          setFeaturedProducts([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching products:', err);
        setFeaturedProducts([]);
        setLoading(false);
      });
  }, []);

  return (
    <>
      {/* Mobile Home */}
      <MobileHome />

      {/* Desktop Home */}
      <div className="hidden md:block pb-16 md:pb-0">
      {/* Hero Slider Section */}
      <HeroSlider />

      {/* Special Offer Section */}
      {offerSettings.productId && (
        <SpecialOffer 
          productId={offerSettings.productId}
          discountPercentage={offerSettings.discountPercentage || 25}
          offerTitle={offerSettings.title}
          offerDescription={offerSettings.description}
        />
      )}

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl mb-4">🚚</div>
              <h3 className="text-xl font-semibold mb-2">Free Shipping</h3>
              <p className="text-gray-600">1-10 days delivery to your doorstep - Free shipping on all orders</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">✅</div>
              <h3 className="text-xl font-semibold mb-2">Quality Guaranteed</h3>
              <p className="text-gray-600">All products tested and verified for quality</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">💳</div>
              <h3 className="text-xl font-semibold mb-2">Secure Payment</h3>
              <p className="text-gray-600">Safe and secure payment options</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Featured Products</h2>
            <Link href="/products" className="btn-primary">
              View All Products
            </Link>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="card h-96 animate-pulse">
                  <div className="bg-gray-200 h-48"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Brands Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Shop by Brand</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {['Dell', 'HP', 'Lenovo', 'ASUS', 'MacBook'].map(brand => (
              <Link
                key={brand}
                href={`/products?brand=${brand}`}
                className="text-center p-6 card hover:scale-105 transition-transform"
              >
                <div className="text-4xl mb-2">💻</div>
                <div className="font-semibold text-lg">{brand}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      </div>
    </>
  );
}

