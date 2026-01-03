import { useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

export default function AdminRoles() {
  return (
    <AdminLayout>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">User Roles & Permissions</h1>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="space-y-4 mb-6">
            <div>
              <h3 className="font-semibold mb-2">Default Roles</h3>
              <div className="space-y-2">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">Admin</p>
                      <p className="text-sm text-gray-600">Full access to all features</p>
                    </div>
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">All Permissions</span>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">Manager</p>
                      <p className="text-sm text-gray-600">Can manage orders, products, and customers</p>
                    </div>
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Limited</span>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">Inventory Staff</p>
                      <p className="text-sm text-gray-600">Can manage products and inventory</p>
                    </div>
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">Limited</span>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">Marketing</p>
                      <p className="text-sm text-gray-600">Can manage products, coupons, and collections</p>
                    </div>
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">Limited</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button className="btn-primary">+ Create Custom Role</button>

          <p className="mt-4 text-sm text-gray-500 italic">
            Full role management with granular permissions will be implemented.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}

