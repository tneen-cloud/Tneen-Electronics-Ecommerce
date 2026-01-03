import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import ProductCard from '../components/ProductCard';
import FilterModal, { FilterState } from '../components/FilterModal';
import { Product } from '../lib/types';
import { matchesSearchQuery } from '../lib/search-utils';

const recentSearches = [
  'Smart watch',
  'Laptop',
  'Headphones',
  'Shoes',
  'Eye glasses',
];

export default function SearchPage() {
  const router = useRouter();
  const { q } = router.query;
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 0]);
  const [sortBy, setSortBy] = useState<'name' | 'name-desc' | 'price-asc' | 'price-desc'>('name');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [additionalFilters, setAdditionalFilters] = useState({
    ram: '',
    storage: '',
    processor: '',
    screenSize: '',
  });

  // Initialize search query from URL parameter
  useEffect(() => {
    if (q && typeof q === 'string') {
      setSearchQuery(q);
    }
  }, [q]);

  useEffect(() => {
      fetch('/api/products')
      .then(res => res.json())
      .then((data: Product[]) => {
        setProducts(data);
        
        // Set price range
        const prices = data.map(p => p.price || 0);
        const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
        setPriceRange([0, maxPrice]);
      })
      .catch(err => console.error('Error fetching products:', err));
  }, []);

  useEffect(() => {
    let filtered = [...products];

    // Filter by search query using improved search utility
    if (searchQuery.trim()) {
      filtered = filtered.filter(p => matchesSearchQuery(p, searchQuery));
      setShowResults(true);
    } else {
      setShowResults(false);
    }

    // Filter by brand
    if (selectedBrand) {
      filtered = filtered.filter(p => p.brand === selectedBrand);
    }

    // Apply additional filters
    if (additionalFilters.ram) {
      filtered = filtered.filter(p => p.specs.ram === additionalFilters.ram);
    }
    if (additionalFilters.storage) {
      filtered = filtered.filter(p => p.specs.storage === additionalFilters.storage);
    }
    if (additionalFilters.processor) {
      filtered = filtered.filter(p => p.specs.processor === additionalFilters.processor);
    }
    if (additionalFilters.screenSize) {
      filtered = filtered.filter(p => p.specs.screen === additionalFilters.screenSize);
    }

    // Filter by price range
    filtered = filtered.filter(p => {
      const price = p.price || 0;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      } else if (sortBy === 'name-desc') {
        return b.name.localeCompare(a.name);
      } else if (sortBy === 'price-asc') {
        const priceA = a.price || 0;
        const priceB = b.price || 0;
        return priceA - priceB;
      } else {
        const priceA = a.price || 0;
        const priceB = b.price || 0;
        return priceB - priceA;
      }
    });

    setFilteredProducts(filtered);
  }, [products, searchQuery, selectedBrand, priceRange, sortBy, additionalFilters]);

  const brands = Array.from(new Set(products.map(p => p.brand))).sort();
  const maxPrice = products.length > 0 ? Math.max(...products.map(p => p.price || 0)) : 0;

  const handleFilterApply = (filters: FilterState) => {
    setSelectedBrand(filters.selectedBrand);
    setPriceRange(filters.priceRange);
    setSortBy(filters.sortBy);
    setAdditionalFilters({
      ram: filters.ram || '',
      storage: filters.storage || '',
      processor: filters.processor || '',
      screenSize: filters.screenSize || '',
    });
  };

  const currentFilters: FilterState = {
    searchQuery,
    selectedBrand,
    priceRange,
    sortBy,
    ram: additionalFilters.ram,
    storage: additionalFilters.storage,
    processor: additionalFilters.processor,
    screenSize: additionalFilters.screenSize,
  };

  return (
    <>
      {/* Mobile View */}
      <div className="md:hidden min-h-screen pb-20">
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
          <button onClick={() => router.back()} className="text-gray-700">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-4 py-4">
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              autoFocus
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Search Results or Recent Searches */}
        {showResults ? (
          <div className="px-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">
              Search Results ({filteredProducts.length})
            </h3>
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold mb-2">No results found</h3>
                <p className="text-gray-600">Try a different search term</p>
              </div>
            )}
          </div>
        ) : (
          <div className="px-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-4">Recent Search</h3>
            <div className="space-y-1">
              {recentSearches.map((search, idx) => (
                <button
                  key={idx}
                  onClick={() => setSearchQuery(search)}
                  className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <span className="text-gray-700">{search}</span>
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Desktop View */}
      <div className="hidden md:block min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold mb-6">Search</h1>
          
          {/* Search Input - Full Width */}
          <div className="mb-8">
            <div className="relative max-w-3xl">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white text-lg"
                autoFocus
              />
            </div>
          </div>

          {/* Search Results */}
          {showResults ? (
            <>
              {filteredProducts.length > 0 ? (
                <>
                  <div className="mb-6 flex items-center justify-between">
                    <p className="text-gray-600">
                      Found <span className="font-semibold text-gray-900">{filteredProducts.length}</span> {filteredProducts.length === 1 ? 'product' : 'products'}
                    </p>
                    <button
                      onClick={() => setIsFilterModalOpen(true)}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                      </svg>
                      Filter
                    </button>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {filteredProducts.map(product => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-16 bg-white rounded-lg">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-2xl font-semibold mb-2">No results found</h3>
                  <p className="text-gray-600">Try a different search term</p>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white rounded-lg p-8">
              <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4">Recent Searches</h3>
              <div className="space-y-2">
                {recentSearches.map((search, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSearchQuery(search)}
                    className="w-full flex items-center justify-between py-3 px-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-primary-300 transition-colors text-left"
                  >
                    <span className="text-gray-700">{search}</span>
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Filter Modal */}
          <FilterModal
            isOpen={isFilterModalOpen}
            onClose={() => setIsFilterModalOpen(false)}
            onApply={handleFilterApply}
            filters={currentFilters}
            brands={brands}
            maxPrice={maxPrice}
            products={products}
          />
        </div>
      </div>
    </>
  );
}

