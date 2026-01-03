import { useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

export default function AdminShipping() {
  return (
    <AdminLayout>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Shipping Settings</h1>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <p className="text-gray-600 mb-4">
            Configure shipping zones, rates, and delivery times for your store.
          </p>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Shipping Zones</h3>
              <p className="text-sm text-gray-500">
                Define regions where you ship (e.g., Somaliland, Somalia, Ethiopia)
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Shipping Rates</h3>
              <p className="text-sm text-gray-500">
                Set flat rates, price-based, or weight-based shipping costs
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Delivery Times</h3>
              <p className="text-sm text-gray-500">
                Configure estimated delivery times for each zone
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-500 italic">
            Full shipping management interface will be implemented with database integration.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}

