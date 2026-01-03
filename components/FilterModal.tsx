import { useState } from 'react';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: FilterState) => void;
  filters: FilterState;
  brands: string[];
  maxPrice: number;
  products?: any[]; // For extracting unique specs
}

export interface FilterState {
  searchQuery: string;
  selectedBrand: string;
  priceRange: [number, number];
  sortBy: 'name' | 'name-desc' | 'price-asc' | 'price-desc';
  ram?: string;
  storage?: string;
  processor?: string;
  screenSize?: string;
}

export default function FilterModal({
  isOpen,
  onClose,
  onApply,
  filters,
  brands,
  maxPrice,
  products = [],
}: FilterModalProps) {
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);

  // Extract unique specs for filtering
  const ramOptions = Array.from(new Set(
    products
      .map(p => p.specs?.ram)
      .filter(Boolean)
      .sort((a, b) => {
        const numA = parseInt(a?.replace('GB', '') || '0');
        const numB = parseInt(b?.replace('GB', '') || '0');
        return numA - numB;
      })
  ));

  const storageOptions = Array.from(new Set(
    products
      .map(p => p.specs?.storage)
      .filter(Boolean)
      .sort()
  ));

  const processorOptions = Array.from(new Set(
    products
      .map(p => p.specs?.processor)
      .filter(Boolean)
      .sort()
  ));

  const screenSizeOptions = Array.from(new Set(
    products
      .map(p => p.specs?.screen)
      .filter(Boolean)
      .sort((a, b) => {
        const numA = parseFloat(a?.replace('"', '') || '0');
        const numB = parseFloat(b?.replace('"', '') || '0');
        return numA - numB;
      })
  ));

  if (!isOpen) return null;

  const handleApply = () => {
    onApply(localFilters);
    onClose();
  };

  const handleClear = () => {
    const clearedFilters: FilterState = {
      ...localFilters,
      searchQuery: '',
      selectedBrand: '',
      priceRange: [0, maxPrice],
      sortBy: 'name',
      ram: '',
      storage: '',
      processor: '',
      screenSize: '',
    };
    setLocalFilters(clearedFilters);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40 md:hidden"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-50 md:hidden flex flex-col max-h-[85vh]">
        <div className="flex-1 overflow-y-auto p-6 pb-24">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Filter</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Close"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Sort Options */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Sort By</h3>
            <div className="space-y-3">
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="sort"
                  value="price-asc"
                  checked={localFilters.sortBy === 'price-asc'}
                  onChange={(e) =>
                    setLocalFilters({ ...localFilters, sortBy: 'price-asc' })
                  }
                  className="w-5 h-5 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span className="ml-3 text-gray-700">Price (Low to High)</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="sort"
                  value="price-desc"
                  checked={localFilters.sortBy === 'price-desc'}
                  onChange={(e) =>
                    setLocalFilters({ ...localFilters, sortBy: 'price-desc' })
                  }
                  className="w-5 h-5 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span className="ml-3 text-gray-700">Price (High to Low)</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="sort"
                  value="name"
                  checked={localFilters.sortBy === 'name'}
                  onChange={(e) =>
                    setLocalFilters({ ...localFilters, sortBy: 'name' })
                  }
                  className="w-5 h-5 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span className="ml-3 text-gray-700">A-Z</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="sort"
                  value="name-desc"
                  checked={localFilters.sortBy === 'name-desc'}
                  onChange={(e) =>
                    setLocalFilters({ ...localFilters, sortBy: 'name-desc' })
                  }
                  className="w-5 h-5 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span className="ml-3 text-gray-700">Z-A</span>
              </label>
            </div>
          </div>

          {/* Search */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Search</h3>
            <input
              type="text"
              value={localFilters.searchQuery}
              onChange={(e) =>
                setLocalFilters({ ...localFilters, searchQuery: e.target.value })
              }
              placeholder="Search products..."
              className="input-field"
            />
          </div>

          {/* Brand Filter */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Brand</h3>
            <select
              value={localFilters.selectedBrand}
              onChange={(e) =>
                setLocalFilters({ ...localFilters, selectedBrand: e.target.value })
              }
              className="input-field"
            >
              <option value="">All Brands</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Price Range: ${localFilters.priceRange[0].toLocaleString()} - ${localFilters.priceRange[1].toLocaleString()}
            </h3>
            <input
              type="range"
              min="0"
              max={maxPrice}
              value={localFilters.priceRange[1]}
              onChange={(e) =>
                setLocalFilters({
                  ...localFilters,
                  priceRange: [localFilters.priceRange[0], parseInt(e.target.value)],
                })
              }
              className="w-full"
            />
          </div>

          {/* RAM Filter */}
          {ramOptions.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">RAM</h3>
              <select
                value={localFilters.ram || ''}
                onChange={(e) =>
                  setLocalFilters({ ...localFilters, ram: e.target.value })
                }
                className="input-field"
              >
                <option value="">All RAM</option>
                {ramOptions.map((ram) => (
                  <option key={ram} value={ram}>
                    {ram}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Storage Filter */}
          {storageOptions.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Storage</h3>
              <select
                value={localFilters.storage || ''}
                onChange={(e) =>
                  setLocalFilters({ ...localFilters, storage: e.target.value })
                }
                className="input-field"
              >
                <option value="">All Storage</option>
                {storageOptions.map((storage) => (
                  <option key={storage} value={storage}>
                    {storage}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Processor Filter */}
          {processorOptions.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Processor</h3>
              <select
                value={localFilters.processor || ''}
                onChange={(e) =>
                  setLocalFilters({ ...localFilters, processor: e.target.value })
                }
                className="input-field"
              >
                <option value="">All Processors</option>
                {processorOptions.map((processor) => (
                  <option key={processor} value={processor}>
                    {processor}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Screen Size Filter */}
          {screenSizeOptions.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Screen Size</h3>
              <select
                value={localFilters.screenSize || ''}
                onChange={(e) =>
                  setLocalFilters({ ...localFilters, screenSize: e.target.value })
                }
                className="input-field"
              >
                <option value="">All Sizes</option>
                {screenSizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
          )}

        </div>
        
        {/* Actions - Sticky at bottom */}
        <div className="sticky bottom-0 bg-white border-t p-4 flex gap-3">
          <button
            onClick={handleClear}
            className="flex-1 py-3 px-4 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
          >
            Clear
          </button>
          <button
            onClick={handleApply}
            className="flex-1 py-3 px-4 bg-black text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors"
          >
            Apply
          </button>
        </div>
      </div>
    </>
  );
}

