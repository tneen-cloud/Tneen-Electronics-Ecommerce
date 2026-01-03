import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '../../../components/AdminLayout';

export default function EditProductPage() {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<any>({
    name: '',
    price_aed: '',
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
    is_active: true,
  });
  const [gallery, setGallery] = useState<Array<{ url: string; type: 'image' | 'video' }>>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`/api/admin/products?id=${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch product');
      }

      const product = await response.json();
      
      // Parse JSON fields to strings for editing
      let ports = '';
      let connectivity = '';
      let features = '';
      
      try {
        if (product.ports) {
          if (typeof product.ports === 'string') {
            ports = product.ports;
          } else {
            ports = JSON.stringify(product.ports);
          }
        }
      } catch (e) {}
      
      try {
        if (product.connectivity) {
          if (typeof product.connectivity === 'string') {
            connectivity = product.connectivity;
          } else {
            connectivity = JSON.stringify(product.connectivity);
          }
        }
      } catch (e) {}
      
      try {
        if (product.features) {
          if (typeof product.features === 'string') {
            features = product.features;
          } else {
            features = JSON.stringify(product.features);
          }
        }
      } catch (e) {}

      // Parse gallery
      let galleryData: Array<{ url: string; type: 'image' | 'video' }> = [];
      try {
        if (product.gallery) {
          if (typeof product.gallery === 'string') {
            galleryData = JSON.parse(product.gallery);
          } else if (Array.isArray(product.gallery)) {
            galleryData = product.gallery;
          }
        }
      } catch (e) {}

      setFormData({
        id: product.id,
        name: product.name || '',
        price_aed: product.price_aed || '',
        price_usd: product.price_usd || '',
        brand: product.brand || '',
        model_number: product.model_number || '',
        image_url: product.image_url || '',
        description: product.description || '',
        processor: product.processor || '',
        ram: product.ram || '',
        storage: product.storage || '',
        screen: product.screen || '',
        gpu: product.gpu || '',
        battery: product.battery || '',
        weight: product.weight || '',
        os: product.os || '',
        display: product.display || '',
        keyboard: product.keyboard || '',
        webcam: product.webcam || '',
        audio: product.audio || '',
        ports: ports,
        connectivity: connectivity,
        features: features,
        is_active: product.is_active !== undefined ? product.is_active : true,
      });
      setGallery(galleryData);
      setLoading(false);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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
    setSaving(true);
    setError('');

    try {
      const token = localStorage.getItem('admin_token');
      
      // Parse JSON fields
      let ports = null;
      let connectivity = null;
      let features = null;
      
      try {
        if (formData.ports) {
          ports = JSON.parse(formData.ports);
        }
      } catch (e) {
        // If not valid JSON, treat as comma-separated
        const parsed = formData.ports.split(',').map((p: string) => p.trim()).filter((p: string) => p);
        ports = parsed.length > 0 ? parsed : null;
      }
      
      try {
        if (formData.connectivity) {
          connectivity = JSON.parse(formData.connectivity);
        }
      } catch (e) {
        const parsed = formData.connectivity.split(',').map((c: string) => c.trim()).filter((c: string) => c);
        connectivity = parsed.length > 0 ? parsed : null;
      }
      
      try {
        if (formData.features) {
          features = JSON.parse(formData.features);
        }
      } catch (e) {
        const parsed = formData.features.split(',').map((f: string) => f.trim()).filter((f: string) => f);
        features = parsed.length > 0 ? parsed : null;
      }

      const response = await fetch('/api/admin/products', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: formData.id,
          name: formData.name,
          price_aed: parseFloat(formData.price_aed),
          price_usd: parseFloat(formData.price_usd),
          brand: formData.brand || null,
          model_number: formData.model_number || null,
          image_url: formData.image_url || null,
          description: formData.description || null,
          processor: formData.processor || null,
          ram: formData.ram || null,
          storage: formData.storage || null,
          screen: formData.screen || null,
          gpu: formData.gpu || null,
          battery: formData.battery || null,
          weight: formData.weight || null,
          os: formData.os || null,
          display: formData.display || null,
          keyboard: formData.keyboard || null,
          webcam: formData.webcam || null,
          audio: formData.audio || null,
          ports: ports,
          connectivity: connectivity,
          features: features,
          gallery: gallery.length > 0 ? gallery : null,
          is_active: formData.is_active,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update product');
      }

      router.push('/admin/products');
    } catch (err: any) {
      setError(err.message);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Edit Product</h1>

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
                Price (AED) *
              </label>
              <input
                type="number"
                step="0.01"
                name="price_aed"
                value={formData.price_aed}
                onChange={handleChange}
                className="input-field"
                required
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
                Image URL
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
              placeholder='e.g., USB-C, HDMI or ["USB-C", "HDMI"]'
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
              placeholder='e.g., WiFi 6, Bluetooth or ["WiFi 6", "Bluetooth"]'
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
              disabled={saving}
              className="btn-primary disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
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
