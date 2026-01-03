import { NextApiRequest, NextApiResponse } from 'next';
import { query, getConnection } from '../../../lib/db';
import { sendOrderConfirmation, sendAdminOrderNotification } from '../../../lib/email';
import { sendPushNotification, createAdminNotification } from '../../../lib/push-notifications';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      order_id,
      user_id,
      customer_name,
      customer_email,
      customer_phone,
      customer_address,
      payment_method,
      payment_account,
      transaction_id,
      total_amount,
      upfront_payment,
      delivery_payment,
      currency,
      payment_status,
      items,
    } = req.body;

    if (!order_id || !customer_name || !customer_email || !items || items.length === 0) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Start transaction
    const connection = await getConnection();
    await connection.beginTransaction();

    try {
      // Create order
      const orderResult = await connection.query(
        `INSERT INTO orders (
          order_id, user_id, customer_name, customer_email, customer_phone, customer_address,
          payment_method, payment_account, transaction_id, total_amount, upfront_payment,
          delivery_payment, currency, payment_status, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')`,
        [
          order_id,
          user_id || null,
          customer_name,
          customer_email,
          customer_phone,
          customer_address,
          payment_method || null,
          payment_account || null,
          transaction_id || null,
          total_amount,
          upfront_payment,
          delivery_payment,
          currency || 'USD',
          payment_status || null,
        ]
      ) as any;

      const orderId = orderResult[0].insertId;

      // Create order items
      for (const item of items) {
        await connection.query(
          `INSERT INTO order_items (order_id, product_id, product_name, product_price, quantity, subtotal)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            orderId,
            item.product_id,
            item.product_name,
            item.product_price,
            item.quantity,
            item.subtotal,
          ]
        );
      }

      await connection.commit();

      // Get created order with items
      const createdOrder = await query(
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
        [orderId]
      );

      const order = Array.isArray(createdOrder) ? createdOrder[0] : createdOrder;
      const orderItems = order.items ? (typeof order.items === 'string' ? JSON.parse(order.items) : order.items) : [];

      // Send email notifications (don't block response if email fails)
      try {
        console.log('📧 Attempting to send email notifications...');
        
        // Send confirmation email to customer
        console.log(`📧 Sending confirmation email to customer: ${order.customer_email}`);
        await sendOrderConfirmation({
          orderId: order.order_id,
          customerName: order.customer_name,
          customerEmail: order.customer_email,
          customerPhone: order.customer_phone || '',
          customerAddress: order.customer_address,
          items: orderItems.map((item: any) => ({
            name: item.product_name,
            quantity: item.quantity,
            price: parseFloat(item.product_price) || 0,
          })),
          subtotal: parseFloat(order.total_amount) || 0,
          upfrontPayment: parseFloat(order.upfront_payment) || 0,
          deliveryPayment: parseFloat(order.delivery_payment) || 0,
          total: parseFloat(order.total_amount) || 0,
          paymentGateway: order.payment_method || 'waafi',
          transactionId: order.transaction_id || undefined,
          orderDate: new Date(order.created_at).toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
        });
        console.log('✅ Customer confirmation email sent successfully');

        // Send notification email to admin
        const adminEmail = process.env.ADMIN_EMAIL || 'ahmed@tneen.cloud';
        console.log(`📧 Sending admin notification email to: ${adminEmail}`);
        await sendAdminOrderNotification({
          orderId: order.order_id,
          customerName: order.customer_name,
          customerEmail: order.customer_email,
          customerPhone: order.customer_phone || '',
          customerAddress: order.customer_address,
          items: orderItems.map((item: any) => ({
            name: item.product_name,
            quantity: item.quantity,
            price: parseFloat(item.product_price) || 0,
          })),
          total: parseFloat(order.total_amount) || 0,
          orderDate: new Date(order.created_at).toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
        });
        console.log('✅ Admin notification email sent successfully');

        // Send push notification to admin
        try {
          await sendPushNotification(
            'New Order Received',
            `Order #${order.order_id} from ${order.customer_name} - $${parseFloat(order.total_amount).toFixed(2)}`,
            {
              type: 'new_order',
              orderId: order.order_id,
              url: `/admin/orders/${order.id}`,
            }
          );
          console.log('✅ Push notification sent to admin');
        } catch (pushError: any) {
          console.error('❌ Failed to send push notification:', pushError.message);
        }

        // Create admin notification in database
        try {
          await createAdminNotification(
            'new_order',
            'New Order Received',
            `Order #${order.order_id} from ${order.customer_name} - $${parseFloat(order.total_amount).toFixed(2)}`,
            {
              orderId: order.order_id,
              orderIdNum: order.id,
              customerName: order.customer_name,
              total: parseFloat(order.total_amount),
            }
          );
        } catch (notifError: any) {
          console.error('❌ Failed to create admin notification:', notifError.message);
        }
      } catch (emailError: any) {
        // Log email error but don't fail the order creation
        console.error('❌ FAILED TO SEND EMAIL NOTIFICATIONS:');
        console.error('Error:', emailError.message || emailError);
        console.error('Stack:', emailError.stack);
        console.error('');
        console.error('⚠️  Order was created successfully, but emails were not sent.');
        console.error('⚠️  Please check your SMTP configuration in .env.local');
        console.error('⚠️  Required variables: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, ADMIN_EMAIL');
      }

      return res.status(201).json(order);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error: any) {
    console.error('Create order error:', error);
    return res.status(500).json({ error: error.message || 'Failed to create order' });
  }
}

