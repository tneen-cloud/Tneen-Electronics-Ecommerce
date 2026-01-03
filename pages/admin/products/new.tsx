import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '../../../components/AdminLayout';

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [formData, setFormData] = useState({
    name: '',
    price_usd: '',
    brand: '',
    model_number: '',
    image_url: '',
    description: '',
    processor: '',
    ram: '',
    storage: '',
    screen: '',
    gpu: '',
    battery: '',
    weight: '',
    os: '',
    display: '',
    keyboard: '',
    webcam: '',
    audio: '',
    ports: '',
    connectivity: '',
    features: '',
    category_id: '',
    stock_quantity: 0,
    low_stock_threshold: 10,
    discount_percentage: 0,
    discount_start_date: '',
    discount_end_date: '',
    meta_title: '',
    meta_description: '',
    slug: '',
    is_active: true,
  });
  const [gallery, setGallery] = useState<Array<{ url: string; type: 'image' | 'video' }>>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch('/api/admin/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setCategories(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const formData = new FormData();
      
      for (let i = 0; i < files.length; i++) {
        formData.append('file', files[i]);
      }

      const response = await fetch('/api/admin/products/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload files');
      }

      const data = await response.json();
      const urls = data.urls || (data.url ? [data.url] : []);
      
      const newItems = urls.map((url: string) => ({
        url,
        type: url.match(/\.(mp4|webm|ogg|mov)$/i) ? 'video' as const : 'image' as const,
      }));

      setGallery([...gallery, ...newItems]);
      e.target.value = ''; // Reset input
    } catch (error: any) {
      alert(error.message || 'Failed to upload files');
    } finally {
      setUploading(false);
    }
  };

  const removeGalleryItem = (index: number) => {
    setGallery(gallery.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('admin_token');
      
      // Parse JSON fields
      let ports = [];
      let connectivity = [];
      let features = [];
      
      try {
        if (formData.ports) ports = JSON.parse(formData.ports);
      } catch (e) {
        // If not valid JSON, treat as comma-separated
        ports = formData.ports.split(',').map(p => p.trim()).filter(p => p);
      }
      
      try {
        if (formData.connectivity) connectivity = JSON.parse(formData.connectivity);
      } catch (e) {
        connectivity = formData.connectivity.split(',').map(c => c.trim()).filter(c => c);
      }
      
      try {
        if (formData.features) features = JSON.parse(formData.features);
      } catch (e) {
        features = formData.features.split(',').map(f => f.trim()).filter(f => f);
      }

      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          price_usd: parseFloat(formData.price_usd),
          category_id: formData.category_id ? parseInt(formData.category_id) : null,
          stock_quantity: parseInt(formData.stock_quantity.toString()) || 0,
          low_stock_threshold: parseInt(formData.low_stock_threshold.toString()) || 10,
          discount_percentage: parseFloat(formData.discount_percentage.toString()) || 0,
          discount_start_date: formData.discount_start_date || null,
          discount_end_date: formData.discount_end_date || null,
          ports: ports.length > 0 ? ports : null,
          connectivity: connectivity.length > 0 ? connectivity : null,
          features: features.length > 0 ? features : null,
          gallery: gallery.length > 0 ? gallery : null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create product');
      }

      router.push('/admin/products');
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Add New Product</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brand
              </label>
              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price (USD) *
              </label>
              <input
                type="number"
                step="0.01"
                name="price_usd"
                value={formData.price_usd}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                className="input-field"
              >
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stock Quantity
              </label>
              <input
                type="number"
                name="stock_quantity"
                value={formData.stock_quantity}
                onChange={handleChange}
                className="input-field"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Low Stock Threshold
              </label>
              <input
                type="number"
                name="low_stock_threshold"
                value={formData.low_stock_threshold}
                onChange={handleChange}
                className="input-field"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Discount Percentage
              </label>
              <input
                type="number"
                step="0.01"
                name="discount_percentage"
                value={formData.discount_percentage}
                onChange={handleChange}
                className="input-field"
                min="0"
                max="100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Discount Start Date
              </label>
              <input
                type="datetime-local"
                name="discount_start_date"
                value={formData.discount_start_date}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Discount End Date
              </label>
              <input
                type="datetime-local"
                name="discount_end_date"
                value={formData.discount_end_date}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Slug (URL-friendly name)
              </label>
              <input
                type="text"
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                className="input-field"
                placeholder="auto-generated-from-name"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Meta Title (SEO)
              </label>
              <input
                type="text"
                name="meta_title"
                value={formData.meta_title}
                onChange={handleChange}
                className="input-field"
                placeholder="SEO title for search engines"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Meta Description (SEO)
              </label>
              <textarea
                name="meta_description"
                value={formData.meta_description}
                onChange={handleChange}
                className="input-field"
                rows={3}
                placeholder="SEO description for search engines"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Model Number
              </label>
              <input
                type="text"
                name="model_number"
                value={formData.model_number}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Main Image URL
              </label>
              <input
                type="url"
                name="image_url"
                value={formData.image_url}
                onChange={handleChange}
                className="input-field"
                placeholder="https://example.com/image.jpg"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gallery (Images & Videos)
              </label>
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleFileUpload}
                disabled={uploading}
                className="input-field"
              />
              {uploading && <p className="text-sm text-gray-500 mt-1">Uploading...</p>}
              
              {gallery.length > 0 && (
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                  {gallery.map((item, index) => (
                    <div key={index} className="relative group">
                      {item.type === 'image' ? (
                        <img src={item.url} alt={`Gallery ${index + 1}`} className="w-full h-32 object-cover rounded-lg" />
                      ) : (
                        <video src={item.url} className="w-full h-32 object-cover rounded-lg" controls />
                      )}
                      <button
                        type="button"
                        onClick={() => removeGalleryItem(index)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Processor
              </label>
              <input
                type="text"
                name="processor"
                value={formData.processor}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Intel i7-11th Gen"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                RAM
              </label>
              <input
                type="text"
                name="ram"
                value={formData.ram}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., 8GB, 16GB"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Storage
              </label>
              <input
                type="text"
                name="storage"
                value={formData.storage}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., 256GB SSD, 512GB SSD"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Screen Size
              </label>
              <input
                type="text"
                name="screen"
                value={formData.screen}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., 13.3 inch, 15.6 inch"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                GPU
              </label>
              <input
                type="text"
                name="gpu"
                value={formData.gpu}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., 4GB NVIDIA, Integrated"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Battery
              </label>
              <input
                type="text"
                name="battery"
                value={formData.battery}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., 60Wh, Up to 10 hours"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Weight
              </label>
              <input
                type="text"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., 1.3kg, 2.5lbs"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Operating System
              </label>
              <input
                type="text"
                name="os"
                value={formData.os}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Windows 11, macOS, Linux"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Display
              </label>
              <input
                type="text"
                name="display"
                value={formData.display}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., FHD IPS, 4K UHD"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Keyboard
              </label>
              <input
                type="text"
                name="keyboard"
                value={formData.keyboard}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Backlit, Full-size"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Webcam
              </label>
              <input
                type="text"
                name="webcam"
                value={formData.webcam}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., 720p, 1080p HD"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Audio
              </label>
              <input
                type="text"
                name="audio"
                value={formData.audio}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Stereo speakers, Dolby Audio"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="input-field"
              rows={4}
              placeholder="Product description..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ports (comma-separated or JSON array)
            </label>
            <input
              type="text"
              name="ports"
              value={formData.ports}
              onChange={handleChange}
              className="input-field"
              placeholder='e.g., USB-C, HDMI, USB 3.0 or ["USB-C", "HDMI", "USB 3.0"]'
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Connectivity (comma-separated or JSON array)
            </label>
            <input
              type="text"
              name="connectivity"
              value={formData.connectivity}
              onChange={handleChange}
              className="input-field"
              placeholder='e.g., WiFi 6, Bluetooth 5.0 or ["WiFi 6", "Bluetooth 5.0"]'
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Features (comma-separated or JSON array)
            </label>
            <input
              type="text"
              name="features"
              value={formData.features}
              onChange={handleChange}
              className="input-field"
              placeholder='e.g., Touch Screen, 2-in-1 or ["Touch Screen", "2-in-1"]'
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <label className="ml-2 text-sm text-gray-700">Product is active</label>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Product'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
