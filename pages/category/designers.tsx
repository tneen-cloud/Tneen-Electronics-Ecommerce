import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import ProductCard from '../../components/ProductCard';
import FilterModal, { FilterState } from '../../components/FilterModal';
import { Product } from '../../lib/types';
import { matchesSearchQuery } from '../../lib/search-utils';

export default function DesignersCategoryPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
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

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then((data: Product[]) => {
        if (Array.isArray(data)) {
          // Filter for designers: High-end graphics, good displays, powerful processors
          // Priority: Dedicated GPU or high-end integrated, good RAM, powerful CPU
          const designerProducts = data.filter(product => {
            const ram = product.specs.ram || '';
            const gpu = (product.specs.gpu || '').toLowerCase();
            const processor = (product.specs.processor || '').toLowerCase();
            const ramGB = parseInt(ram.replace(/[^0-9]/g, '')) || 0;
            
            // Designers need: 16GB+ RAM, dedicated GPU or high-end integrated, powerful CPU
            const hasDedicatedGPU = gpu.includes('rtx') || gpu.includes('gtx') || 
                                  gpu.includes('radeon') || gpu.includes('nvidia') ||
                                  gpu.includes('amd');
            const hasPowerfulProcessor = processor.includes('i7') || processor.includes('i9') || 
                                       processor.includes('ryzen') || processor.includes('m1') ||
                                       processor.includes('m2');
            
            return ramGB >= 16 && (hasDedicatedGPU || hasPowerfulProcessor);
          });
          
          setProducts(designerProducts);
          setFilteredProducts(designerProducts);
          
          if (designerProducts.length > 0) {
            const prices = designerProducts.map(p => p.price || 0);
            const maxPrice = Math.max(...prices);
            setPriceRange([0, maxPrice]);
          }
        } else {
          setProducts([]);
          setFilteredProducts([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching products:', err);
        setProducts([]);
        setFilteredProducts([]);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let filtered = [...products];

    if (selectedBrand) {
      filtered = filtered.filter(p => p.brand === selectedBrand);
    }

    if (searchQuery) {
      filtered = filtered.filter(p => matchesSearchQuery(p, searchQuery));
    }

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

    filtered = filtered.filter(p => {
      const price = p.price || 0;
      return price >= priceRange[0] && price <= priceRange[1];
    });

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
    setSearchQuery(filters.searchQuery);
    setSelectedBrand(filters.selectedBrand);
    setPriceRange(filters.priceRange);
    setSortBy(filters.sortBy);
  };

  const currentFilters: FilterState = {
    searchQuery,
    selectedBrand,
    priceRange,
    sortBy,
  };

  return (
    <div className="container mx-auto px-4 py-8 pb-20 md:pb-8">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">🎨</span>
          <h1 className="text-2xl md:text-4xl font-bold">Laptops for Designers</h1>
        </div>
        <p className="text-gray-600">Stunning displays and powerful graphics for graphic design, video editing, and creative projects</p>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="text-gray-600">
          {loading ? 'Loading...' : `${filteredProducts.length} products found`}
        </div>
        <button
          onClick={() => setIsFilterModalOpen(true)}
          className="md:hidden flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          <span className="font-medium">Filter</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="hidden lg:block lg:w-64 flex-shrink-0">
          <div className="card p-6 sticky top-20">
            <h2 className="text-xl font-semibold mb-4">Filters</h2>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Search</label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="input-field"
              />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Brand</label>
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="input-field"
              >
                <option value="">All Brands</option>
                {brands.map(brand => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">
                Price: ${priceRange[0].toLocaleString()} - ${priceRange[1].toLocaleString()}
              </label>
              <input
                type="range"
                min="0"
                max={maxPrice}
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                className="w-full"
              />
            </div>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedBrand('');
                setPriceRange([0, maxPrice]);
                setAdditionalFilters({ ram: '', storage: '', processor: '', screenSize: '' });
              }}
              className="btn-secondary w-full"
            >
              Clear Filters
            </button>
          </div>
        </aside>

        <div className="flex-1">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div className="text-gray-600">
              Showing {filteredProducts.length} of {products.length} products
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="input-field w-auto"
              >
                <option value="name">Name (A-Z)</option>
                <option value="name-desc">Name (Z-A)</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="card h-96 animate-pulse">
                  <div className="bg-gray-200 h-48"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-2xl font-semibold mb-2">No products found</h3>
              <p className="text-gray-600">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        onApply={handleFilterApply}
        filters={currentFilters}
        brands={brands}
        maxPrice={maxPrice}
      />
    </div>
  );
}

