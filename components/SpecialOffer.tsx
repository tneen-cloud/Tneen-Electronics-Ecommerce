import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '../lib/types';

interface SpecialOfferProps {
  productId?: string; // Optional: if not provided, will use first product or configured product
  discountPercentage?: number; // Optional discount percentage
  offerTitle?: string; // Optional custom title
  offerDescription?: string; // Optional custom description
}

export default function SpecialOffer({ 
  productId, 
  discountPercentage = 20,
  offerTitle,
  offerDescription 
}: SpecialOfferProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then((products: Product[]) => {
        if (Array.isArray(products) && products.length > 0) {
          let selectedProduct: Product | null = null;
          
          if (productId) {
            // Find product by ID
            selectedProduct = products.find(p => p.id === productId) || null;
          }
          
          // If no product found by ID, use first product or a random one
          if (!selectedProduct) {
            selectedProduct = products[0];
          }
          
          setProduct(selectedProduct);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching offer product:', err);
        setLoading(false);
      });
  }, [productId]);

  if (loading || !product) {
    return null;
  }

  const originalPrice = product.price || 0;
  const discountAmount = (originalPrice * discountPercentage) / 100;
  const offerPrice = originalPrice - discountAmount;

  return (
    <section className="py-8 md:py-12 bg-gradient-to-r from-red-50 via-orange-50 to-yellow-50 border-y-4 border-red-500">
      <div className="container mx-auto px-4">
        <div className="card p-6 md:p-8 overflow-hidden relative">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-0 right-0 w-64 h-64 bg-red-500 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-orange-500 rounded-full -ml-24 -mb-24"></div>
          </div>

          <div className="relative z-10 grid md:grid-cols-2 gap-6 md:gap-8 items-center">
            {/* Left Side - Product Info */}
            <div>
              <div className="inline-block bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold mb-4 animate-pulse">
                🔥 SPECIAL OFFER - {discountPercentage}% OFF
              </div>
              
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3 md:mb-4">
                {offerTitle || `Limited Time Offer: ${product.name}`}
              </h2>
              
              <p className="text-gray-700 mb-4 md:mb-6 text-sm md:text-base">
                {offerDescription || `Get this amazing laptop at an unbeatable price. Perfect for work, study, and entertainment.`}
              </p>

              {/* Key Specs */}
              <div className="grid grid-cols-2 gap-3 mb-4 md:mb-6">
                {product.specs.processor && (
                  <div className="bg-white/80 rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Processor</div>
                    <div className="font-semibold text-sm">{product.specs.processor}</div>
                  </div>
                )}
                {product.specs.ram && (
                  <div className="bg-white/80 rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">RAM</div>
                    <div className="font-semibold text-sm">{product.specs.ram}</div>
                  </div>
                )}
                {product.specs.storage && (
                  <div className="bg-white/80 rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Storage</div>
                    <div className="font-semibold text-sm">{product.specs.storage}</div>
                  </div>
                )}
                {product.specs.screen && (
                  <div className="bg-white/80 rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Screen</div>
                    <div className="font-semibold text-sm">{product.specs.screen}</div>
                  </div>
                )}
              </div>

              {/* Pricing */}
              <div className="mb-4 md:mb-6">
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="text-3xl md:text-4xl font-bold text-red-600">
                    ${offerPrice.toFixed(2)}
                  </span>
                  <span className="text-xl md:text-2xl text-gray-500 line-through">
                    ${originalPrice.toFixed(2)}
                  </span>
                  <span className="bg-red-600 text-white px-2 py-1 rounded text-sm font-bold">
                    Save ${discountAmount.toFixed(2)}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  Limited stock available. Offer ends soon!
                </p>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href={`/products/${product.id}`}
                  className="btn-primary text-center py-3 px-6 font-semibold text-base"
                >
                  View Details
                </Link>
                <Link
                  href={`/products/${product.id}`}
                  className="btn-secondary text-center py-3 px-6 font-semibold text-base border-2 border-primary-600"
                >
                  Buy Now
                </Link>
              </div>
            </div>

            {/* Right Side - Product Image */}
            <div className="relative">
              <div className="relative aspect-square md:aspect-auto md:h-96 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl overflow-hidden">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-contain p-4"
                    unoptimized
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-8xl">💻</span>
                  </div>
                )}
              </div>
              
              {/* Discount Badge on Image */}
              <div className="absolute top-4 right-4 bg-red-600 text-white rounded-full w-20 h-20 flex flex-col items-center justify-center shadow-lg animate-bounce">
                <span className="text-2xl font-bold">{discountPercentage}%</span>
                <span className="text-xs">OFF</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

