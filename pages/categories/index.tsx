import { useRouter } from 'next/router';
import Link from 'next/link';

const electronicsSubcategories = [
  { name: 'Laptops', icon: '💻', slug: 'laptops', description: 'Professional and gaming laptops' },
  { name: 'Mobile Phones', icon: '📱', slug: 'mobile-phones', description: 'Smartphones and accessories' },
  { name: 'Headphones', icon: '🎧', slug: 'headphones', description: 'Audio devices and headphones' },
  { name: 'Smart Watches', icon: '⌚', slug: 'smart-watches', description: 'Wearable technology' },
  { name: 'Mobile Cases', icon: '📱', slug: 'mobile-cases', description: 'Phone cases and covers' },
  { name: 'Monitors', icon: '🖥️', slug: 'monitors', description: 'Computer monitors and displays' },
  { name: 'Tablets', icon: '📱', slug: 'tablets', description: 'Tablets and e-readers' },
  { name: 'Keyboards', icon: '⌨️', slug: 'keyboards', description: 'Mechanical and wireless keyboards' },
  { name: 'Mice', icon: '🖱️', slug: 'mice', description: 'Computer mice and trackpads' },
  { name: 'Speakers', icon: '🔊', slug: 'speakers', description: 'Audio speakers and sound systems' },
];

export default function CategoriesPage() {
  const router = useRouter();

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
            <h1 className="text-lg font-bold">Categories</h1>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="px-4 py-6">
          <div className="grid grid-cols-2 gap-4">
            {electronicsSubcategories.map((category) => (
              <Link
                key={category.slug}
                href={`/categories/${category.slug}`}
                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="text-5xl mb-3">{category.icon}</div>
                  <h3 className="font-semibold text-gray-900 mb-1">{category.name}</h3>
                  <p className="text-xs text-gray-500">{category.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop View - Redirect or show different content */}
      <div className="hidden md:block">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold mb-8">Categories</h1>
          <div className="grid grid-cols-3 lg:grid-cols-4 gap-6">
            {electronicsSubcategories.map((category) => (
              <Link
                key={category.slug}
                href={`/categories/${category.slug}`}
                className="card p-6 text-center hover:scale-105 transition-transform"
              >
                <div className="text-5xl mb-4">{category.icon}</div>
                <h3 className="font-semibold text-lg mb-2">{category.name}</h3>
                <p className="text-sm text-gray-600">{category.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

