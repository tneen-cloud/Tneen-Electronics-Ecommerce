import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { Product } from '../../lib/types';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    store_name: 'Tneen Electronics Store',
    store_email: '',
    store_phone: '',
    store_address: '',
    logo_url: '/LOGO.png',
    currency: 'USD',
    tax_rate: 0,
    offer_product_id: '',
    offer_discount: 25,
    offer_title: '',
    offer_description: '',
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  useEffect(() => {
    // Load existing settings
    fetch('/api/admin/settings')
      .then(res => res.json())
      .then((data: any) => {
        if (data) {
          setSettings(prev => ({
            ...prev,
            ...data,
            offer_discount: data.offer_discount || 25,
          }));
        }
      })
      .catch(err => {
        console.error('Error loading settings:', err);
      });

    // Load products for offer selection
    setLoadingProducts(true);
    fetch('/api/products')
      .then(res => res.json())
      .then((data: Product[]) => {
        if (Array.isArray(data)) {
          setProducts(data);
        }
        setLoadingProducts(false);
      })
      .catch(() => {
        setLoadingProducts(false);
      });
  }, []);

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        alert('Settings saved successfully');
      } else {
        alert('Failed to save settings');
      }
    } catch (error) {
      alert('Error saving settings');
    }
  };

  return (
    <AdminLayout>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Store Settings</h1>

        <div className="bg-white rounded-xl shadow-lg p-6 space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">General Settings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Store Name</label>
                <input
                  type="text"
                  value={settings.store_name}
                  onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Store Email</label>
                <input
                  type="email"
                  value={settings.store_email}
                  onChange={(e) => setSettings({ ...settings, store_email: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Store Phone</label>
                <input
                  type="text"
                  value={settings.store_phone}
                  onChange={(e) => setSettings({ ...settings, store_phone: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Currency</label>
                <select
                  value={settings.currency}
                  onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                  className="input-field"
                >
                  <option value="USD">USD</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Store Address</label>
                <textarea
                  value={settings.store_address}
                  onChange={(e) => setSettings({ ...settings, store_address: e.target.value })}
                  className="input-field"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Logo URL</label>
                <input
                  type="url"
                  value={settings.logo_url}
                  onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Tax Rate (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={settings.tax_rate}
                  onChange={(e) => setSettings({ ...settings, tax_rate: parseFloat(e.target.value) })}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <div className="border-t pt-6">
            <h2 className="text-xl font-semibold mb-4">Special Offer Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Offer Product</label>
                <select
                  value={settings.offer_product_id}
                  onChange={(e) => setSettings({ ...settings, offer_product_id: e.target.value })}
                  className="input-field"
                  disabled={loadingProducts}
                >
                  <option value="">Select a product...</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name} - ${product.price || 0}
                    </option>
                  ))}
                </select>
                {loadingProducts && (
                  <p className="text-xs text-gray-500 mt-1">Loading products...</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Discount Percentage (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={settings.offer_discount}
                  onChange={(e) => setSettings({ ...settings, offer_discount: parseInt(e.target.value) || 0 })}
                  className="input-field"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Offer Title (Optional)</label>
                <input
                  type="text"
                  value={settings.offer_title}
                  onChange={(e) => setSettings({ ...settings, offer_title: e.target.value })}
                  className="input-field"
                  placeholder="Leave empty to use product name"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Offer Description (Optional)</label>
                <textarea
                  value={settings.offer_description}
                  onChange={(e) => setSettings({ ...settings, offer_description: e.target.value })}
                  className="input-field"
                  rows={3}
                  placeholder="Leave empty to use default description"
                />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Configure the special offer that appears on the home page. Select a product and set the discount percentage.
            </p>
          </div>

          <div className="border-t pt-6">
            <h2 className="text-xl font-semibold mb-4">Email Templates</h2>
            <p className="text-sm text-gray-600 mb-4">
              Configure email templates for order confirmations, password resets, etc.
            </p>
            <p className="text-sm text-gray-500 italic">
              Email template editor will be implemented here.
            </p>
          </div>

          <div className="border-t pt-6">
            <button onClick={handleSave} className="btn-primary">
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

