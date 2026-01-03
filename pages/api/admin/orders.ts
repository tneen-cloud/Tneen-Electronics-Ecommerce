import { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth } from '../../../middleware/auth';
import { query } from '../../../lib/db';
import { AuthRequest } from '../../../middleware/auth';
import { sendOrderStatusUpdate, sendAdminStatusUpdateNotification } from '../../../lib/email';
import { sendPushNotification } from '../../../lib/push-notifications';

export default async function handler(req: AuthRequest, res: NextApiResponse) {
  // Require admin authentication
  const isAuthenticated = await requireAuth(req, res, true);
  if (!isAuthenticated) return;

  try {
    if (req.method === 'GET') {
      // Get all orders or single order
      const { id, order_id } = req.query;

      if (id) {
        const orders = await query(
          `SELECT o.*, 
           JSON_ARRAYAGG(
             JSON_OBJECT(
               'id', oi.id,
               'product_id', oi.product_id,
               'product_name', oi.product_name,
               'product_price', oi.product_price,
               'quantity', oi.quantity,
               'subtotal', oi.subtotal
             )
           ) as items
           FROM orders o
           LEFT JOIN order_items oi ON o.id = oi.order_id
           WHERE o.id = ?
           GROUP BY o.id`,
          [id]
        );
        
        if (Array.isArray(orders) && orders.length > 0) {
          const order = orders[0] as any;
          order.items = order.items ? JSON.parse(order.items) : [];
          return res.status(200).json(order);
        }
        return res.status(404).json({ error: 'Order not found' });
      }

      if (order_id) {
        const orders = await query(
          `SELECT o.*, 
           JSON_ARRAYAGG(
             JSON_OBJECT(
               'id', oi.id,
               'product_id', oi.product_id,
               'product_name', oi.product_name,
               'product_price', oi.product_price,
               'quantity', oi.quantity,
               'subtotal', oi.subtotal
             )
           ) as items
           FROM orders o
           LEFT JOIN order_items oi ON o.id = oi.order_id
           WHERE o.order_id = ?
           GROUP BY o.id`,
          [order_id]
        );
        
        if (Array.isArray(orders) && orders.length > 0) {
          const order = orders[0] as any;
          order.items = order.items ? JSON.parse(order.items) : [];
          return res.status(200).json(order);
        }
        return res.status(404).json({ error: 'Order not found' });
      }

      // Get all orders
      const orders = await query(
        'SELECT * FROM orders ORDER BY created_at DESC LIMIT 100'
      );
      return res.status(200).json(orders);
    }

    if (req.method === 'PUT') {
      // Update order status
      const { id, status, notes } = req.body;

      if (!id) {
        return res.status(400).json({ error: 'Order ID is required' });
      }

      const updates: string[] = [];
      const values: any[] = [];

      if (status) {
        updates.push('status = ?');
        values.push(status);
      }

      if (notes !== undefined) {
        updates.push('notes = ?');
        values.push(notes);
      }

      if (updates.length === 0) {
        return res.status(400).json({ error: 'No fields to update' });
      }

      values.push(id);

      // Get the current order before updating
      const currentOrder = await query('SELECT * FROM orders WHERE id = ?', [id]);
      const order = Array.isArray(currentOrder) ? currentOrder[0] : currentOrder;
      const oldStatus = (order as any).status;

      // Update the order
      await query(
        `UPDATE orders SET ${updates.join(', ')} WHERE id = ?`,
        values
      );

      // Get the updated order with items
      const updatedOrderResult = await query(
        `SELECT o.*, 
         JSON_ARRAYAGG(
           JSON_OBJECT(
             'id', oi.id,
             'product_id', oi.product_id,
             'product_name', oi.product_name,
             'product_price', oi.product_price,
             'quantity', oi.quantity,
             'subtotal', oi.subtotal
           )
         ) as items
         FROM orders o
         LEFT JOIN order_items oi ON o.id = oi.order_id
         WHERE o.id = ?
         GROUP BY o.id`,
        [id]
      );

      const updatedOrder = Array.isArray(updatedOrderResult) ? updatedOrderResult[0] : updatedOrderResult;
      const orderItems = (updatedOrder as any).items 
        ? (typeof (updatedOrder as any).items === 'string' 
            ? JSON.parse((updatedOrder as any).items) 
            : (updatedOrder as any).items)
        : [];

      // Send email notifications if status changed
      if (status && status !== oldStatus) {
        try {
          console.log(`📧 Order status changed from ${oldStatus} to ${status}. Sending notifications...`);
          
          // Send to customer
          await sendOrderStatusUpdate({
            orderId: (updatedOrder as any).order_id,
            customerName: (updatedOrder as any).customer_name,
            customerEmail: (updatedOrder as any).customer_email,
            oldStatus: oldStatus,
            newStatus: status,
            orderDate: new Date((updatedOrder as any).created_at).toLocaleString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }),
            total: parseFloat((updatedOrder as any).total_amount) || 0,
            items: orderItems.map((item: any) => ({
              name: item.product_name,
              quantity: item.quantity,
              price: parseFloat(item.product_price) || 0,
            })),
          });
          console.log('✅ Customer status update email sent');

          // Send to admin
          await sendAdminStatusUpdateNotification({
            orderId: (updatedOrder as any).order_id,
            customerName: (updatedOrder as any).customer_name,
            customerEmail: (updatedOrder as any).customer_email,
            oldStatus: oldStatus,
            newStatus: status,
            orderDate: new Date((updatedOrder as any).created_at).toLocaleString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }),
            total: parseFloat((updatedOrder as any).total_amount) || 0,
            items: orderItems.map((item: any) => ({
              name: item.product_name,
              quantity: item.quantity,
              price: parseFloat(item.product_price) || 0,
            })),
          });
          console.log('✅ Admin status update notification sent');

          // Send push notification to customer
          try {
            await sendPushNotification(
              'Order Status Updated',
              `Your order #${(updatedOrder as any).order_id} is now ${status}`,
              {
                type: 'order_status_update',
                orderId: (updatedOrder as any).order_id,
                status: status,
                url: `/orders/${(updatedOrder as any).order_id}`,
              },
              (updatedOrder as any).user_id || undefined
            );
            console.log('✅ Push notification sent to customer');
          } catch (pushError: any) {
            console.error('❌ Failed to send push notification:', pushError.message);
          }
        } catch (emailError: any) {
          // Log email error but don't fail the status update
          console.error('❌ Failed to send status update emails:', emailError.message);
        }
      }

      return res.status(200).json(updatedOrder);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error: any) {
    console.error('Admin orders error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

