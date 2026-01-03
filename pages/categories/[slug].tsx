import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import ProductCard from '../../components/ProductCard';
import FilterModal, { FilterState } from '../../components/FilterModal';
import { Product } from '../../lib/types';
import { matchesSearchQuery } from '../../lib/search-utils';

const categoryMap: Record<string, { name: string; icon: string }> = {
  'laptops': { name: 'Laptops', icon: '💻' },
  'mobile-phones': { name: 'Mobile Phones', icon: '📱' },
  'headphones': { name: 'Headphones', icon: '🎧' },
  'smart-watches': { name: 'Smart Watches', icon: '⌚' },
  'monitors': { name: 'Monitors', icon: '🖥️' },
  'tablets': { name: 'Tablets', icon: '📱' },
  'mobile-cases': { name: 'Mobile Cases', icon: '📱' },
  'keyboards': { name: 'Keyboards', icon: '⌨️' },
  'mice': { name: 'Mice', icon: '🖱️' },
  'speakers': { name: 'Speakers', icon: '🔊' },
};

export default function CategoryDetailPage() {
  const router = useRouter();
  const { slug } = router.query;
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

  const category = slug && typeof slug === 'string' ? categoryMap[slug] : null;

  // Helper function to check if product is a laptop
  const isLaptop = (product: Product): boolean => {
    const nameLower = product.name.toLowerCase();
    const brandLower = product.brand.toLowerCase();
    const laptopBrands = ['dell', 'hp', 'lenovo', 'asus', 'macbook', 'apple', 'acer', 'msi', 'razer', 'samsung', 'lg', 'huawei', 'xiaomi'];
    const isLaptopBrand = laptopBrands.some(brand => brandLower.includes(brand));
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
    const hasLaptopSpecs = !!(product.specs.processor && product.specs.ram && product.specs.storage);
    return isLaptopBrand || hasLaptopKeyword || hasLaptopSpecs;
  };

  useEffect(() => {
    if (slug) {
      fetch('/api/products')
        .then(res => res.json())
        .then((data: Product[]) => {
          // Filter products based on category
          let filtered: Product[] = [];
          
          if (slug === 'laptops') {
            // Only show laptops
            filtered = data.filter(p => isLaptop(p));
          } else if (slug === 'monitors') {
            filtered = data.filter(p => 
              p.name.toLowerCase().includes('monitor') ||
              p.name.toLowerCase().includes('display')
            );
          } else if (slug === 'headphones') {
            filtered = data.filter(p => 
              p.name.toLowerCase().includes('headphone') ||
              p.name.toLowerCase().includes('earphone') ||
              p.name.toLowerCase().includes('earbud')
            );
          } else if (slug === 'mobile-phones' || slug === 'smartphones') {
            filtered = data.filter(p => 
              p.name.toLowerCase().includes('phone') ||
              p.name.toLowerCase().includes('smartphone') ||
              p.name.toLowerCase().includes('mobile') ||
              (p.name.toLowerCase().includes('iphone') || p.name.toLowerCase().includes('galaxy') || p.name.toLowerCase().includes('pixel'))
            );
          } else if (slug === 'smart-watches') {
            filtered = data.filter(p => 
              p.name.toLowerCase().includes('watch') ||
              p.name.toLowerCase().includes('smartwatch')
            );
          } else if (slug === 'mobile-cases') {
            filtered = data.filter(p => 
              p.name.toLowerCase().includes('case') ||
              p.name.toLowerCase().includes('cover') ||
              p.name.toLowerCase().includes('protector')
            );
          } else if (slug === 'tablets') {
            filtered = data.filter(p => 
              p.name.toLowerCase().includes('tablet') ||
              p.name.toLowerCase().includes('ipad')
            );
          } else if (slug === 'keyboards') {
            filtered = data.filter(p => 
              p.name.toLowerCase().includes('keyboard')
            );
          } else if (slug === 'mice') {
            filtered = data.filter(p => 
              p.name.toLowerCase().includes('mouse') ||
              p.name.toLowerCase().includes('trackpad')
            );
          } else if (slug === 'speakers') {
            filtered = data.filter(p => 
              p.name.toLowerCase().includes('speaker') ||
              p.name.toLowerCase().includes('soundbar')
            );
          } else {
            // Default: show nothing for unknown categories
            filtered = [];
          }

          // Exclude laptops from non-laptop categories
          if (slug !== 'laptops') {
            filtered = filtered.filter(p => !isLaptop(p));
          }

          setProducts(filtered);
          setFilteredProducts(filtered);
          
          const prices = filtered.map(p => p.price || 0);
          const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
          setPriceRange([0, maxPrice]);
          
          setLoading(false);
        })
        .catch(err => {
          console.error('Error fetching products:', err);
          setLoading(false);
        });
    }
  }, [slug]);

  useEffect(() => {
    let filtered = [...products];

    if (selectedBrand) {
      filtered = filtered.filter(p => p.brand === selectedBrand);
    }

    if (searchQuery) {
      filtered = filtered.filter(p => matchesSearchQuery(p, searchQuery));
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
    // Store additional filters in state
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

  if (!category) {
    return (
      <div className="md:hidden min-h-screen pb-20 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-xl font-semibold mb-4">Category not found</h2>
          <Link href="/categories" className="btn-primary">
            Back to Categories
          </Link>
        </div>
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
            <h1 className="text-lg font-bold">{category.name}</h1>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsFilterModalOpen(true)}
              className="text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </button>
            <Link href="/search" className="text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Products Grid */}
        <div className="px-4 py-4">
          {loading ? (
            <div className="grid grid-cols-2 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl shadow-sm p-3 animate-pulse">
                  <div className="bg-gray-200 h-32 rounded-lg mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">{category.icon}</div>
              <h3 className="text-xl font-semibold mb-2">No products found</h3>
              <p className="text-gray-600">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>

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

      {/* Desktop View */}
      <div className="hidden md:block container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">{category.name}</h1>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </>
  );
}

