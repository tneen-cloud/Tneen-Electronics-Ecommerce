import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Product, GalleryItem } from '../../lib/types';
import { addToCart } from '../../lib/cart';
import ProductGallery from '../../components/ProductGallery';
import ProductCard from '../../components/ProductCard';
import MobileProductDetail from '../../components/MobileProductDetail';
import ProductImageFetcher from '../../components/ProductImageFetcher';
import ProductSpecificationsTable from '../../components/ProductSpecificationsTable';
import ProductVariantSelector from '../../components/ProductVariantSelector';

export default function ProductDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [product, setProduct] = useState<Product | null>(null);
  const [displayProduct, setDisplayProduct] = useState<Product | null>(null); // Currently displayed product (may be a variant)
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [relatedPage, setRelatedPage] = useState(1);
  const [hasMoreRelated, setHasMoreRelated] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  const handleImagesFetched = (images: GalleryItem[]) => {
    if (product) {
      setProduct({
        ...product,
        gallery: images,
        image: images[0]?.url || product.image,
      });
    }
  };

  const fetchRelatedProducts = useCallback(async (productId: string, page: number) => {
    try {
      setIsLoadingMore(true);
      const allProducts = await fetch('/api/products').then(res => res.json());
      const currentProduct = allProducts.find((p: Product) => p.id === productId);
      
      if (!currentProduct) {
        setIsLoadingMore(false);
        return;
      }

      // Find products with similar price (±30% price range)
      const priceRange = currentProduct.price * 0.3;
      const similarPriceProducts = allProducts
        .filter((p: Product) => 
          p.id !== productId &&
          Math.abs((p.price || 0) - currentProduct.price) <= priceRange
        )
        .sort((a: Product, b: Product) => 
          Math.abs((a.price || 0) - currentProduct.price) - Math.abs((b.price || 0) - currentProduct.price)
        );

      const itemsPerPage = 8;
      const startIndex = (page - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      const pageProducts = similarPriceProducts.slice(startIndex, endIndex);

      if (page === 1) {
        setRelatedProducts(pageProducts);
      } else {
        setRelatedProducts(prev => [...prev, ...pageProducts]);
      }

      setHasMoreRelated(endIndex < similarPriceProducts.length);
      setIsLoadingMore(false);
    } catch (err) {
      console.error('Error fetching related products:', err);
      setIsLoadingMore(false);
    }
  }, []);

  const handleVariantChange = (variant: Product) => {
    setDisplayProduct(variant);
    // Don't update URL to avoid reload loops - just update the displayed product
    // router.replace(`/products/${variant.id}`, undefined, { shallow: true });
  };

  const handleAddToCart = async () => {
    const productToAdd = displayProduct || product;
    if (productToAdd) {
      await addToCart(productToAdd, quantity);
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
      
      // Trigger cart update event
      window.dispatchEvent(new Event('cartUpdated'));
    }
  };

  const handleLoadMoreRelated = () => {
    if (id && hasMoreRelated && !isLoadingMore) {
      const nextPage = relatedPage + 1;
      setRelatedPage(nextPage);
      fetchRelatedProducts(id as string, nextPage);
    }
  };

  useEffect(() => {
    if (!id || typeof id !== 'string') return;
    
    // Prevent multiple fetches for the same product
    if (product && product.id === id) return;
    
    // Reset loading state
    setLoading(true);
    
    let cancelled = false;
    
    fetch(`/api/products?id=${id}`)
      .then(res => res.json())
      .then((data: Product) => {
        // Only update if not cancelled and ID still matches (prevent race conditions)
        if (!cancelled && data && data.id === id) {
          setProduct(data);
          setDisplayProduct(data); // Initially display the main product
          setLoading(false);
          
          // Fetch related products (products with near price)
          fetchRelatedProducts(id, 1);
        }
      })
      .catch(err => {
        if (!cancelled) {
          console.error('Error fetching product:', err);
          setLoading(false);
        }
      });
    
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="h-96 bg-gray-200 rounded"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="text-6xl mb-4">❌</div>
        <h2 className="text-2xl font-semibold mb-4">Product not found</h2>
        <Link href="/products" className="btn-primary">
          Back to Products
        </Link>
      </div>
    );
  }

  // Use displayProduct if available, otherwise use product
  const currentProduct = displayProduct || product;
  const price = currentProduct.price || 0;
  const currencySymbol = '$';

  return (
    <>
      {/* Notification Toast */}
      {showNotification && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-white rounded-lg shadow-2xl border border-gray-200 p-4 min-w-[300px] max-w-md animate-slide-down">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-gray-900">Product Added to Cart</p>
                <p className="text-sm text-gray-600">{product?.name}</p>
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

      {/* Mobile Product Detail */}
      <div className="md:hidden">
        <MobileProductDetail 
          product={currentProduct} 
          relatedProducts={relatedProducts}
          onLoadMoreRelated={handleLoadMoreRelated}
          hasMoreRelated={hasMoreRelated}
          variants={product.variants}
          onVariantChange={handleVariantChange}
        />
      </div>

      {/* Desktop Product Detail */}
      <div className="hidden md:block container mx-auto px-4 py-8 pb-20 md:pb-8">
      {/* Fetch real images from Google Images */}
      {product && <ProductImageFetcher product={product} onImagesFetched={handleImagesFetched} />}
      
      <Link href="/products" className="text-primary-600 hover:text-primary-700 mb-4 inline-block">
        ← Back to Products
      </Link>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* Product Gallery */}
        {currentProduct.gallery && currentProduct.gallery.length > 0 ? (
          <ProductGallery gallery={currentProduct.gallery} productName={currentProduct.name} />
        ) : (
          <div className="card p-8">
            <div className="bg-gradient-to-br from-primary-100 to-primary-200 h-96 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <div className="text-8xl mb-4">💻</div>
                <div className="text-2xl font-semibold text-primary-700">{currentProduct.brand}</div>
              </div>
            </div>
          </div>
        )}

        {/* Product Info */}
        <div>
          <h1 className="text-3xl font-bold mb-4">{currentProduct.name}</h1>
          
          {/* Variant Selector */}
          {product.variants && product.variants.length > 0 && (
            <ProductVariantSelector
              product={product}
              variants={product.variants}
              onVariantChange={handleVariantChange}
            />
          )}
          
          <div className="mb-6">
            <div className="flex items-baseline gap-4 mb-4">
              <span className="text-4xl font-bold text-primary-600">
                {currencySymbol} {price.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Shipping Information */}
          <div className="card p-6 mb-6 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200">
            <div className="flex items-start gap-4">
              <div className="text-4xl">🚚</div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Shipping Information</h3>
                <div className="space-y-2 text-gray-700">
                  <p className="flex items-center gap-2">
                    <span className="font-semibold text-green-600">Free Shipping</span>
                    <span>- 1-10 days delivery to your doorstep</span>
                  </p>
                  <p className="text-sm text-gray-600">
                    All orders include free shipping with delivery directly to your home address. 
                    Estimated delivery time is 1-10 business days depending on your location.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Specifications Table */}
          <ProductSpecificationsTable product={currentProduct} />

          {/* Quick Specifications (Legacy - can be removed) */}
          <div className="card p-6 mb-6 hidden">
            <h2 className="text-xl font-semibold mb-4">Specifications</h2>
            <div className="space-y-3">
              {currentProduct.specs.processor && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Processor:</span>
                  <span className="font-medium">{currentProduct.specs.processor}</span>
                </div>
              )}
              {currentProduct.specs.ram && (
                <div className="flex justify-between">
                  <span className="text-gray-600">RAM:</span>
                  <span className="font-medium">{currentProduct.specs.ram}</span>
                </div>
              )}
              {currentProduct.specs.storage && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Storage:</span>
                  <span className="font-medium">{currentProduct.specs.storage}</span>
                </div>
              )}
              {currentProduct.specs.screen && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Screen Size:</span>
                  <span className="font-medium">{currentProduct.specs.screen}</span>
                </div>
              )}
              {currentProduct.specs.gpu && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Graphics:</span>
                  <span className="font-medium">{currentProduct.specs.gpu}</span>
                </div>
              )}
              {currentProduct.specs.features && currentProduct.specs.features.length > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Features:</span>
                  <span className="font-medium">{currentProduct.specs.features.join(', ')}</span>
                </div>
              )}
              {currentProduct.specs.battery && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Battery:</span>
                  <span className="font-medium">{currentProduct.specs.battery}</span>
                </div>
              )}
              {currentProduct.specs.weight && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Weight:</span>
                  <span className="font-medium">{currentProduct.specs.weight}</span>
                </div>
              )}
              {currentProduct.specs.os && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Operating System:</span>
                  <span className="font-medium">{currentProduct.specs.os}</span>
                </div>
              )}
              {currentProduct.specs.ports && currentProduct.specs.ports.length > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Ports:</span>
                  <span className="font-medium">{currentProduct.specs.ports.join(', ')}</span>
                </div>
              )}
              {currentProduct.specs.connectivity && currentProduct.specs.connectivity.length > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Connectivity:</span>
                  <span className="font-medium">{currentProduct.specs.connectivity.join(', ')}</span>
                </div>
              )}
              {currentProduct.specs.display && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Display:</span>
                  <span className="font-medium">{currentProduct.specs.display}</span>
                </div>
              )}
              {currentProduct.specs.keyboard && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Keyboard:</span>
                  <span className="font-medium">{currentProduct.specs.keyboard}</span>
                </div>
              )}
              {currentProduct.specs.webcam && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Webcam:</span>
                  <span className="font-medium">{currentProduct.specs.webcam}</span>
                </div>
              )}
              {currentProduct.specs.audio && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Audio:</span>
                  <span className="font-medium">{currentProduct.specs.audio}</span>
                </div>
              )}
            </div>
          </div>

          {/* Add to Cart */}
          <div className="card p-6">
            <div className="flex items-center gap-4 mb-4">
              <label className="font-medium">Quantity:</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-100"
                >
                  -
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-16 text-center border border-gray-300 rounded-lg py-2"
                  min="1"
                />
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-100"
                >
                  +
                </button>
              </div>
            </div>
            <button
              onClick={handleAddToCart}
              className={`w-full btn-primary flex items-center justify-center gap-2 ${
                addedToCart ? 'bg-green-600 hover:bg-green-700' : ''
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {addedToCart ? 'Added to Cart ✓' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="text-3xl font-bold mb-8">Related Products</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {relatedProducts.map(relatedProduct => (
              <ProductCard key={relatedProduct.id} product={relatedProduct} />
            ))}
          </div>
        </section>
      )}
      </div>
    </>
  );
}

