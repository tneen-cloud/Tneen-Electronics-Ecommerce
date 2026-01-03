import { useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

export default function AdminCMS() {
  return (
    <AdminLayout>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Content Management</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-2">About Us</h3>
            <p className="text-sm text-gray-600 mb-4">Manage your store's about page content</p>
            <button className="btn-secondary text-sm">Edit</button>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-2">Contact</h3>
            <p className="text-sm text-gray-600 mb-4">Manage contact information and form</p>
            <button className="btn-secondary text-sm">Edit</button>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-2">FAQs</h3>
            <p className="text-sm text-gray-600 mb-4">Manage frequently asked questions</p>
            <button className="btn-secondary text-sm">Edit</button>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-2">Blog</h3>
            <p className="text-sm text-gray-600 mb-4">Manage blog posts and articles</p>
            <button className="btn-secondary text-sm">Manage</button>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-2">Banners & Sliders</h3>
            <p className="text-sm text-gray-600 mb-4">Manage homepage banners and sliders</p>
            <button className="btn-secondary text-sm">Manage</button>
          </div>
        </div>

        <p className="mt-6 text-sm text-gray-500 italic">
          Full CMS functionality with rich text editor will be implemented for each content type.
        </p>
      </div>
    </AdminLayout>
  );
}

