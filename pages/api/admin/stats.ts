import { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth } from '../../../middleware/auth';
import { query } from '../../../lib/db';
import { AuthRequest } from '../../../middleware/auth';

export default async function handler(req: AuthRequest, res: NextApiResponse) {
  const isAuthenticated = await requireAuth(req, res, true);
  if (!isAuthenticated) return;

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { period = 'month' } = req.query; // day, week, month

    // Calculate date range
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case 'day':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    // Total sales
    const salesResult = await query(
      `SELECT COALESCE(SUM(total_amount), 0) as total_sales, COUNT(*) as total_orders
       FROM orders
       WHERE created_at >= ? AND payment_status != 'cancelled'`,
      [startDate]
    );
    const sales = Array.isArray(salesResult) && salesResult.length > 0 ? salesResult[0] : { total_sales: 0, total_orders: 0 };

    // Total orders (all time)
    const allOrdersResult = await query('SELECT COUNT(*) as count FROM orders');
    const totalOrders = Array.isArray(allOrdersResult) && allOrdersResult.length > 0 ? allOrdersResult[0].count : 0;

    // New customers (this period)
    const customersResult = await query(
      `SELECT COUNT(*) as count FROM users WHERE role = 'customer' AND created_at >= ?`,
      [startDate]
    );
    const newCustomers = Array.isArray(customersResult) && customersResult.length > 0 ? customersResult[0].count : 0;

    // Total customers
    const allCustomersResult = await query(`SELECT COUNT(*) as count FROM users WHERE role = 'customer'`);
    const totalCustomers = Array.isArray(allCustomersResult) && allCustomersResult.length > 0 ? allCustomersResult[0].count : 0;

    // Best-selling products
    const bestSelling = await query(
      `SELECT p.id, p.name, p.brand, SUM(oi.quantity) as total_sold, SUM(oi.subtotal) as revenue
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       JOIN orders o ON oi.order_id = o.id
       WHERE o.created_at >= ? AND o.payment_status != 'cancelled'
       GROUP BY p.id, p.name, p.brand
       ORDER BY total_sold DESC
       LIMIT 10`,
      [startDate]
    );

    // Low stock alerts
    const lowStock = await query(
      `SELECT id, name, brand, stock_quantity, low_stock_threshold
       FROM products
       WHERE is_active = TRUE AND stock_quantity <= low_stock_threshold
       ORDER BY stock_quantity ASC
       LIMIT 10`
    );

    // Revenue by day/week/month
    let revenueData: any[] = [];
    if (period === 'day') {
      // Hourly data for today
      const hourlyRevenue = await query(
        `SELECT HOUR(created_at) as period, COALESCE(SUM(total_amount), 0) as revenue
         FROM orders
         WHERE DATE(created_at) = CURDATE() AND payment_status != 'cancelled'
         GROUP BY HOUR(created_at)
         ORDER BY period`
      );
      revenueData = Array.isArray(hourlyRevenue) ? hourlyRevenue : [];
    } else if (period === 'week') {
      // Daily data for last 7 days
      const dailyRevenue = await query(
        `SELECT DATE(created_at) as period, COALESCE(SUM(total_amount), 0) as revenue
         FROM orders
         WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) AND payment_status != 'cancelled'
         GROUP BY DATE(created_at)
         ORDER BY period`
      );
      revenueData = Array.isArray(dailyRevenue) ? dailyRevenue : [];
    } else {
      // Daily data for current month
      const monthlyRevenue = await query(
        `SELECT DATE(created_at) as period, COALESCE(SUM(total_amount), 0) as revenue
         FROM orders
         WHERE created_at >= ? AND payment_status != 'cancelled'
         GROUP BY DATE(created_at)
         ORDER BY period`,
        [startDate]
      );
      revenueData = Array.isArray(monthlyRevenue) ? monthlyRevenue : [];
    }

    // Pending orders
    const pendingOrdersResult = await query(
      `SELECT COUNT(*) as count FROM orders WHERE status = 'pending'`
    );
    const pendingOrders = Array.isArray(pendingOrdersResult) && pendingOrdersResult.length > 0 ? pendingOrdersResult[0].count : 0;

    // Recent orders
    const recentOrders = await query(
      `SELECT o.*, u.name as customer_name, u.email as customer_email
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC
       LIMIT 10`
    );

    return res.status(200).json({
      sales: {
        total: parseFloat(sales.total_sales || 0),
        orders: parseInt(sales.total_orders || 0),
        period,
      },
      orders: {
        total: parseInt(totalOrders || 0),
        pending: parseInt(pendingOrders || 0),
      },
      customers: {
        new: parseInt(newCustomers || 0),
        total: parseInt(totalCustomers || 0),
      },
      bestSelling: Array.isArray(bestSelling) ? bestSelling : [],
      lowStock: Array.isArray(lowStock) ? lowStock : [],
      revenueData: revenueData.map((r: any) => ({
        period: r.period,
        revenue: parseFloat(r.revenue || 0),
      })),
      recentOrders: Array.isArray(recentOrders) ? recentOrders : [],
    });
  } catch (error: any) {
    console.error('Stats API error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

