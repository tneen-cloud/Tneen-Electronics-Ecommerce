import { useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

export default function AdminPayments() {
  return (
    <AdminLayout>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Payment Settings</h1>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <p className="text-gray-600 mb-4">
            Configure payment gateways and payment methods for your store.
          </p>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Sifalo Pay</h3>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Sifalo Pay Gateway</p>
                  <p className="text-sm text-gray-500">Currently active</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Payment Methods</h3>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                <li>Edahab (Mobile Money)</li>
                <li>ZAAD (Waafi)</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Payment Configuration</h3>
              <p className="text-sm text-gray-500">
                Payment split: 5% upfront, 95% on delivery
              </p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

