import { Product } from '../lib/types';

interface ProductSpecificationsTableProps {
  product: Product;
}

export default function ProductSpecificationsTable({ product }: ProductSpecificationsTableProps) {
  // Build specifications array - only include fields that have actual data
  const specifications: Array<{ type: string; feature: string }> = [];

  // Helper function to extract storage from product name if not in specs
  const extractStorageFromName = (name: string): string | null => {
    // Try to match "512GB SSD", "1TB SSD", etc.
    const storageWithTypeMatch = name.match(/(\d+)\s*(GB|TB)\s+(SSD|HDD|NVMe|M\.2|M2|PCIe)/i);
    if (storageWithTypeMatch) {
      return `${storageWithTypeMatch[1]}${storageWithTypeMatch[2]} ${storageWithTypeMatch[3]}`;
    }
    // Try to match just size, then look for type elsewhere
    const storageSizeMatch = name.match(/(\d+)\s*(GB|TB)(?!\s*(?:RAM|Memory))/i);
    if (storageSizeMatch) {
      const storageTypeMatch = name.match(/(SSD|HDD|NVMe|M\.2|M2|PCIe)/i);
      if (storageTypeMatch) {
        return `${storageSizeMatch[1]}${storageSizeMatch[2]} ${storageTypeMatch[1]}`;
      }
      return `${storageSizeMatch[1]}${storageSizeMatch[2]}`;
    }
    return null;
  };

  // Helper function to check if product has touch from name
  const hasTouchFromName = (name: string): boolean => {
    const nameLower = name.toLowerCase();
    return nameLower.includes('touch') || nameLower.includes('touchscreen') || nameLower.includes('touch screen');
  };

  // Model Number
  if (product.modelNumber) {
    specifications.push({
      type: 'Model Number',
      feature: product.modelNumber,
    });
  }

  // Processor
  if (product.specs.processor) {
    specifications.push({
      type: 'Processor',
      feature: product.specs.processor,
    });
  }

  // Operating System
  if (product.specs.os) {
    specifications.push({
      type: 'Operating System',
      feature: product.specs.os,
    });
  }

  // Memory (RAM)
  if (product.specs.ram) {
    specifications.push({
      type: 'Memory (RAM)',
      feature: product.specs.ram,
    });
  }

  // Graphics (GPU)
  if (product.specs.gpu) {
    specifications.push({
      type: 'Graphics',
      feature: product.specs.gpu,
    });
  }

  // Display
  if (product.specs.display) {
    specifications.push({
      type: 'Display',
      feature: product.specs.display,
    });
  }

  // Screen Size
  if (product.specs.screen) {
    specifications.push({
      type: 'Screen Size',
      feature: product.specs.screen,
    });
  }

  // Storage - check database first, then extract from name if missing
  let storageValue: string | undefined = product.specs.storage;
  if (!storageValue) {
    const extractedStorage = extractStorageFromName(product.name);
    storageValue = extractedStorage || undefined;
  }
  if (storageValue) {
    specifications.push({
      type: 'Storage',
      feature: storageValue,
    });
  }

  // Battery
  if (product.specs.battery) {
    specifications.push({
      type: 'Battery',
      feature: product.specs.battery,
    });
  }

  // Weight
  if (product.specs.weight) {
    specifications.push({
      type: 'Weight',
      feature: product.specs.weight,
    });
  }

  // Ports
  if (product.specs.ports && product.specs.ports.length > 0) {
    specifications.push({
      type: 'Ports',
      feature: product.specs.ports.join(', '),
    });
  }

  // Connectivity
  if (product.specs.connectivity && product.specs.connectivity.length > 0) {
    specifications.push({
      type: 'Connectivity',
      feature: product.specs.connectivity.join(', '),
    });
  }

  // Keyboard
  if (product.specs.keyboard) {
    specifications.push({
      type: 'Keyboard',
      feature: product.specs.keyboard,
    });
  }

  // Webcam
  if (product.specs.webcam) {
    specifications.push({
      type: 'Webcam',
      feature: product.specs.webcam,
    });
  }

  // Audio
  if (product.specs.audio) {
    specifications.push({
      type: 'Audio',
      feature: product.specs.audio,
    });
  }

  // Touch Screen - check features first, then product name
  const hasTouchInFeatures = product.specs.features && (
    product.specs.features.some((f: string) => 
      f.toLowerCase().includes('touch') || f.toLowerCase().includes('touchscreen')
    )
  );
  const hasTouchInName = hasTouchFromName(product.name);
  if (hasTouchInFeatures || hasTouchInName) {
    specifications.push({
      type: 'Touch Screen',
      feature: 'Yes',
    });
  }

  // Features (excluding touch since we show it separately)
  if (product.specs.features && product.specs.features.length > 0) {
    const otherFeatures = product.specs.features.filter((f: string) => 
      !f.toLowerCase().includes('touch') && !f.toLowerCase().includes('touchscreen')
    );
    if (otherFeatures.length > 0) {
      specifications.push({
        type: 'Features',
        feature: otherFeatures.join(', '),
      });
    }
  }

  // If no specifications are available, show a message
  if (specifications.length === 0) {
    return (
      <div className="card p-4 md:p-6 mb-6">
        <h2 className="text-lg md:text-xl font-semibold mb-4">Technical Specifications</h2>
        <p className="text-gray-600">No specifications available for this product.</p>
      </div>
    );
  }

  return (
    <div className="card p-4 md:p-6 mb-6">
      <h2 className="text-lg md:text-xl font-semibold mb-4 md:mb-6">Technical Specifications</h2>
      <div className="overflow-x-auto -mx-4 md:mx-0">
        <table className="w-full border-collapse min-w-full">
          <thead>
            <tr className="bg-gray-50">
              <th className="border border-gray-300 px-2 md:px-4 py-2 md:py-3 text-left font-semibold text-gray-700 text-xs md:text-sm w-1/3">
                Type
              </th>
              <th className="border border-gray-300 px-2 md:px-4 py-2 md:py-3 text-left font-semibold text-gray-700 text-xs md:text-sm">
                Feature
              </th>
            </tr>
          </thead>
          <tbody>
            {specifications.map((spec, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="border border-gray-300 px-2 md:px-4 py-2 md:py-3 font-medium text-gray-700 bg-gray-50 align-top text-xs md:text-sm">
                  {spec.type}
                </td>
                <td className="border border-gray-300 px-2 md:px-4 py-2 md:py-3 text-gray-600 whitespace-pre-line text-xs md:text-sm">
                  {spec.feature}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

