import { useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

export default function AdminReports() {
  const [reportType, setReportType] = useState<'sales' | 'products' | 'customers' | 'inventory'>('sales');
  const [dateRange, setDateRange] = useState<'day' | 'week' | 'month' | 'year'>('month');

  return (
    <AdminLayout>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Reports & Analytics</h1>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex gap-4 mb-4">
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as any)}
              className="input-field"
            >
              <option value="sales">Sales Report</option>
              <option value="products">Product Performance</option>
              <option value="customers">Customer Acquisition</option>
              <option value="inventory">Inventory Report</option>
            </select>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
              className="input-field"
            >
              <option value="day">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Sales Report</h3>
              <p className="text-sm text-gray-600">
                View total sales, revenue, order counts, and trends over time
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Product Performance</h3>
              <p className="text-sm text-gray-600">
                Analyze best-selling products, low performers, and inventory turnover
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Customer Analytics</h3>
              <p className="text-sm text-gray-600">
                Track new customer acquisition, customer lifetime value, and retention
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Inventory Reports</h3>
              <p className="text-sm text-gray-600">
                Monitor stock levels, low stock alerts, and inventory valuation
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm text-gray-500 italic">
            Full reporting dashboard with charts and export functionality will be implemented.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}

