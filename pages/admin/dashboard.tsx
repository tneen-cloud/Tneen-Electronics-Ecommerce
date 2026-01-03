import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import Link from 'next/link';

interface Stats {
  sales: {
    total: number;
    orders: number;
    period: string;
  };
  orders: {
    total: number;
    pending: number;
  };
  customers: {
    new: number;
    total: number;
  };
  bestSelling: Array<{
    id: number;
    name: string;
    brand: string;
    total_sold: number;
    revenue: number;
  }>;
  lowStock: Array<{
    id: number;
    name: string;
    brand: string;
    stock_quantity: number;
    low_stock_threshold: number;
  }>;
  revenueData: Array<{
    period: string;
    revenue: number;
  }>;
  recentOrders: any[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('month');

  useEffect(() => {
    fetchStats();
  }, [period]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`/api/admin/stats?period=${period}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch stats');
      }

      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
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

  if (!stats) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <p className="text-gray-600">Failed to load dashboard data</p>
        </div>
      </AdminLayout>
    );
  }

  const maxRevenue = Math.max(...stats.revenueData.map(d => d.revenue), 1);

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setPeriod('day')}
              className={`px-4 py-2 rounded-lg ${
                period === 'day' ? 'bg-primary-600 text-white' : 'bg-gray-200'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setPeriod('week')}
              className={`px-4 py-2 rounded-lg ${
                period === 'week' ? 'bg-primary-600 text-white' : 'bg-gray-200'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setPeriod('month')}
              className={`px-4 py-2 rounded-lg ${
                period === 'month' ? 'bg-primary-600 text-white' : 'bg-gray-200'
              }`}
            >
              Month
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Total Sales</p>
                <p className="text-2xl font-bold text-primary-600">
                  ${stats.sales.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-gray-500 mt-1">{stats.sales.orders} orders</p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.orders.total}</p>
                <p className="text-xs text-red-600 mt-1">{stats.orders.pending} pending</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">New Customers</p>
                <p className="text-2xl font-bold text-green-600">{stats.customers.new}</p>
                <p className="text-xs text-gray-500 mt-1">{stats.customers.total} total</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Low Stock Items</p>
                <p className="text-2xl font-bold text-red-600">{stats.lowStock.length}</p>
                <p className="text-xs text-gray-500 mt-1">Need attention</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Revenue Chart */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-4">Revenue ({period})</h2>
            <div className="h-64 flex items-end justify-between gap-2">
              {stats.revenueData.length > 0 ? (
                stats.revenueData.map((data, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center">
                    <div className="w-full flex items-end justify-center" style={{ height: '200px' }}>
                      <div
                        className="w-full bg-primary-600 rounded-t transition-all hover:bg-primary-700"
                        style={{ height: `${(data.revenue / maxRevenue) * 100}%` }}
                        title={`$${data.revenue.toFixed(2)}`}
                      />
                    </div>
                    <div className="text-xs text-gray-500 mt-2 text-center">
                      {period === 'day' 
                        ? `${data.period}:00`
                        : new Date(data.period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                      }
                    </div>
                  </div>
                ))
              ) : (
                <div className="w-full text-center text-gray-500 py-12">
                  No revenue data for this period
                </div>
              )}
            </div>
          </div>

          {/* Best Selling Products */}
          <div className="card p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Best Selling Products</h2>
              <Link href="/admin/products" className="text-primary-600 text-sm hover:text-primary-700">
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {stats.bestSelling.length > 0 ? (
                stats.bestSelling.slice(0, 5).map((product) => (
                  <div key={product.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{product.name}</p>
                      <p className="text-xs text-gray-500">{product.brand}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{product.total_sold} sold</p>
                      <p className="text-xs text-gray-500">${(typeof product.revenue === 'number' ? product.revenue : parseFloat(product.revenue || 0)).toFixed(2)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">No sales data</p>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Low Stock Alerts */}
          <div className="card p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Low Stock Alerts</h2>
              <Link href="/admin/products" className="text-primary-600 text-sm hover:text-primary-700">
                Manage
              </Link>
            </div>
            <div className="space-y-3">
              {stats.lowStock.length > 0 ? (
                stats.lowStock.map((product) => (
                  <div key={product.id} className="flex justify-between items-center p-3 bg-red-50 rounded-lg border border-red-200">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{product.name}</p>
                      <p className="text-xs text-gray-500">{product.brand}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-red-600">
                        {product.stock_quantity} / {product.low_stock_threshold}
                      </p>
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="text-xs text-primary-600 hover:text-primary-700"
                      >
                        Update Stock
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">All products are well stocked</p>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="card p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Recent Orders</h2>
              <Link href="/admin/orders" className="text-primary-600 text-sm hover:text-primary-700">
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {stats.recentOrders.length > 0 ? (
                stats.recentOrders.map((order: any) => (
                  <Link
                    key={order.id}
                    href={`/admin/orders/${order.id}`}
                    className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-medium text-sm">Order #{order.order_id}</p>
                        <p className="text-xs text-gray-500">
                          {order.customer_name || order.customer_email || 'Guest'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">${parseFloat(order.total_amount || 0).toFixed(2)}</p>
                        <span className={`text-xs px-2 py-1 rounded ${
                          order.order_status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          order.order_status === 'processing' ? 'bg-blue-100 text-blue-800' :
                          order.order_status === 'shipped' ? 'bg-purple-100 text-purple-800' :
                          order.order_status === 'delivered' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {order.order_status}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">No recent orders</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
