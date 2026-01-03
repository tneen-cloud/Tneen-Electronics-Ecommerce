import { useState } from 'react';
import { Product } from '../lib/types';

interface ProductVariantSelectorProps {
  product: Product;
  variants: Product[];
  onVariantChange: (variant: Product) => void;
}

export default function ProductVariantSelector({
  product,
  variants,
  onVariantChange,
}: ProductVariantSelectorProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(product.id);

  if (!variants || variants.length === 0) {
    return null;
  }

  const allVariants = [product, ...variants];
  const selectedVariant = allVariants.find(v => v.id === selectedVariantId) || product;

  const handleVariantChange = (variantId: string) => {
    setSelectedVariantId(variantId);
    const variant = allVariants.find(v => v.id === variantId);
    if (variant) {
      onVariantChange(variant);
    }
  };

  const getVariantLabel = (variant: Product) => {
    // Extract differences from the variant name
    const differences: string[] = [];
    
    if (variant.specs.ram) differences.push(variant.specs.ram);
    if (variant.specs.storage) differences.push(variant.specs.storage);
    if (variant.specs.processor) {
      const proc = variant.specs.processor.split(' ')[0]; // Just the processor type
      differences.push(proc);
    }
    
    if (differences.length > 0) {
      return differences.join(' / ');
    }
    
    // Fallback to price
    const price = variant.price || 0;
    return `$${price.toLocaleString()}`;
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-gray-900 mb-2">
        Select Variant:
      </label>
      <div className="flex flex-wrap gap-2">
        {allVariants.map((variant) => {
          const isSelected = variant.id === selectedVariantId;
          const price = variant.price || 0;
          const currencySymbol = '$';
          
          return (
            <button
              key={variant.id}
              onClick={() => handleVariantChange(variant.id)}
              className={`px-4 py-2 rounded-lg border-2 transition-all text-sm ${
                isSelected
                  ? 'border-primary-600 bg-primary-50 text-primary-700 font-semibold'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-primary-300'
              }`}
            >
              <div className="text-left">
                <div className="font-medium">{getVariantLabel(variant)}</div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {currencySymbol} {price.toLocaleString()}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

