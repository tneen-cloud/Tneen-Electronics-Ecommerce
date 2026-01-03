import nodemailer from 'nodemailer';

// Email configuration - uses environment variables
const createTransporter = () => {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT || '587');
  const secure = process.env.SMTP_SECURE === 'true'; // true for 465, false for other ports
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASSWORD || '';

  console.log('📧 Creating email transporter with config:');
  console.log('   Host:', host);
  console.log('   Port:', port);
  console.log('   Secure:', secure);
  console.log('   User:', user ? `${user.substring(0, 3)}***` : 'NOT SET');

  // For production, use SMTP settings from environment variables
  // For development, you can use Gmail, SendGrid, or other services
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
    // Add TLS options for better compatibility
    tls: {
      rejectUnauthorized: false, // Allow self-signed certificates (for development)
      ciphers: 'SSLv3',
    },
    // Connection timeout
    connectionTimeout: 10000, // 10 seconds
    greetingTimeout: 10000,
    socketTimeout: 10000,
  });

  return transporter;
};

export interface OrderEmailData {
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  subtotal: number;
  upfrontPayment: number;
  deliveryPayment: number;
  total: number;
  paymentGateway: string;
  transactionId?: string;
  orderDate: string;
}

export interface AdminEmailData {
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  orderDate: string;
}

// Generate order confirmation email HTML for customer
export function generateOrderConfirmationEmail(data: OrderEmailData): string {
  const itemsHtml = data.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">$${item.price.toFixed(2)}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">$${(item.price * item.quantity).toFixed(2)}</td>
    </tr>
  `
    )
    .join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation - ${data.orderId}</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0;">Order Confirmation</h1>
    <p style="color: #e0e7ff; margin: 10px 0 0 0;">Thank you for your order!</p>
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
    <p>Dear ${data.customerName},</p>
    
    <p>We have received your order and are processing it. Your order details are below:</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h2 style="margin-top: 0; color: #2563eb;">Order #${data.orderId}</h2>
      <p><strong>Order Date:</strong> ${data.orderDate}</p>
      <p><strong>Shipping Address:</strong> ${data.customerAddress}</p>
      <p><strong>Phone:</strong> ${data.customerPhone}</p>
    </div>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #2563eb;">Order Items</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f3f4f6;">
            <th style="padding: 10px; text-align: left; border-bottom: 2px solid #e5e7eb;">Product</th>
            <th style="padding: 10px; text-align: center; border-bottom: 2px solid #e5e7eb;">Qty</th>
            <th style="padding: 10px; text-align: right; border-bottom: 2px solid #e5e7eb;">Price</th>
            <th style="padding: 10px; text-align: right; border-bottom: 2px solid #e5e7eb;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
    </div>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #2563eb;">Payment Summary</h3>
      <table style="width: 100%;">
        <tr>
          <td style="padding: 8px 0;">Subtotal:</td>
          <td style="text-align: right; padding: 8px 0;">$${data.subtotal.toFixed(2)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0;">Shipping:</td>
          <td style="text-align: right; padding: 8px 0; color: #10b981; font-weight: bold;">FREE (1-10 days)</td>
        </tr>
        <tr style="border-top: 2px solid #e5e7eb;">
          <td style="padding: 8px 0; font-weight: bold;">Total:</td>
          <td style="text-align: right; padding: 8px 0; font-weight: bold; color: #2563eb;">$${data.total.toFixed(2)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #dc2626;">Upfront Payment (5%):</td>
          <td style="text-align: right; padding: 8px 0; color: #dc2626; font-weight: bold;">$${data.upfrontPayment.toFixed(2)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0;">On Delivery (95%):</td>
          <td style="text-align: right; padding: 8px 0; font-weight: bold;">$${data.deliveryPayment.toFixed(2)}</td>
        </tr>
      </table>
    </div>
    
    <div style="background: #dbeafe; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2563eb;">
      <p style="margin: 0;"><strong>Payment Method:</strong> ${data.paymentGateway.toUpperCase()}</p>
      ${data.transactionId ? `<p style="margin: 5px 0 0 0;"><strong>Transaction ID:</strong> ${data.transactionId}</p>` : ''}
    </div>
    
    <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
      <p style="margin: 0;"><strong>Shipping Information:</strong></p>
      <p style="margin: 5px 0 0 0;">Your order will be delivered within <strong>1-10 days</strong> to your doorstep with <strong>FREE shipping</strong>.</p>
    </div>
    
    <p>We will send you another email once your order has been shipped.</p>
    
    <p>If you have any questions, please contact us at <a href="mailto:info@tneenlaptops.com" style="color: #2563eb;">info@tneenlaptops.com</a></p>
    
    <p>Thank you for shopping with us!</p>
    
    <p style="margin-top: 30px;">
      Best regards,<br>
      <strong>Tneen Electronics Store</strong>
    </p>
  </div>
</body>
</html>
  `;
}

// Generate admin notification email HTML
export function generateAdminNotificationEmail(data: AdminEmailData): string {
  const itemsHtml = data.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">$${item.price.toFixed(2)}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">$${(item.price * item.quantity).toFixed(2)}</td>
    </tr>
  `
    )
    .join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Order - ${data.orderId}</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0;">New Order Received</h1>
    <p style="color: #fecaca; margin: 10px 0 0 0;">Order #${data.orderId}</p>
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
    <p>A new order has been placed and requires your attention.</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h2 style="margin-top: 0; color: #dc2626;">Order Details</h2>
      <p><strong>Order ID:</strong> ${data.orderId}</p>
      <p><strong>Order Date:</strong> ${data.orderDate}</p>
      <p><strong>Total Amount:</strong> <span style="color: #dc2626; font-size: 1.2em; font-weight: bold;">$${data.total.toFixed(2)}</span></p>
    </div>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #dc2626;">Customer Information</h3>
      <p><strong>Name:</strong> ${data.customerName}</p>
      <p><strong>Email:</strong> <a href="mailto:${data.customerEmail}" style="color: #2563eb;">${data.customerEmail}</a></p>
      <p><strong>Phone:</strong> ${data.customerPhone}</p>
      <p><strong>Shipping Address:</strong> ${data.customerAddress}</p>
    </div>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #dc2626;">Order Items</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f3f4f6;">
            <th style="padding: 10px; text-align: left; border-bottom: 2px solid #e5e7eb;">Product</th>
            <th style="padding: 10px; text-align: center; border-bottom: 2px solid #e5e7eb;">Qty</th>
            <th style="padding: 10px; text-align: right; border-bottom: 2px solid #e5e7eb;">Price</th>
            <th style="padding: 10px; text-align: right; border-bottom: 2px solid #e5e7eb;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
    </div>
    
    <div style="background: #dbeafe; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2563eb;">
      <p style="margin: 0;"><strong>Action Required:</strong> Please process this order and update the order status in the admin panel.</p>
    </div>
    
    <p style="margin-top: 30px;">
      <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001'}/admin/orders" 
         style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
        View Order in Admin Panel
      </a>
    </p>
  </div>
</body>
</html>
  `;
}

// Send email function
export async function sendEmail(
  to: string | string[],
  subject: string,
  html: string,
  text?: string
): Promise<void> {
  try {
    // Check if SMTP is configured
    if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
      const errorMsg = 'SMTP credentials not configured. Please set SMTP_USER and SMTP_PASSWORD in .env.local';
      console.error('❌ EMAIL ERROR:', errorMsg);
      console.error('📧 Email would have been sent to:', Array.isArray(to) ? to.join(', ') : to);
      console.error('📧 Subject:', subject);
      throw new Error(errorMsg);
    }

    console.log('📧 Starting email send process...');
    const transporter = createTransporter();
    const recipients = Array.isArray(to) ? to.join(', ') : to;

    // Verify connection before sending
    console.log('📧 Verifying SMTP connection...');
    try {
      await transporter.verify();
      console.log('✅ SMTP connection verified successfully');
    } catch (verifyError: any) {
      console.error('❌ SMTP verification failed:', verifyError.message);
      console.error('❌ Error code:', verifyError.code);
      console.error('❌ Error command:', verifyError.command);
      if (verifyError.response) {
        console.error('❌ SMTP Response:', verifyError.response);
      }
      throw new Error(`SMTP connection failed: ${verifyError.message}`);
    }

    console.log('📧 Sending email...');
    const info = await transporter.sendMail({
      from: `"Tneen Electronics Store" <${process.env.SMTP_USER}>`,
      to: recipients,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ''), // Strip HTML for text version
    });

    console.log('✅ Email sent successfully!');
    console.log('📧 To:', recipients);
    console.log('📧 Subject:', subject);
    console.log('📧 Message ID:', info.messageId);
    console.log('📧 Response:', info.response);
  } catch (error: any) {
    console.error('❌ EMAIL ERROR DETAILS:');
    console.error('   Message:', error.message || error);
    console.error('   Code:', error.code);
    console.error('   Command:', error.command);
    console.error('   Failed to send email to:', Array.isArray(to) ? to.join(', ') : to);
    if (error.response) {
      console.error('   SMTP Response:', error.response);
    }
    if (error.responseCode) {
      console.error('   Response Code:', error.responseCode);
    }
    if (error.stack) {
      console.error('   Stack:', error.stack);
    }
    
    // Provide helpful error messages for common issues
    if (error.code === 'EAUTH') {
      throw new Error('SMTP Authentication failed. Please check your SMTP_USER and SMTP_PASSWORD. For Gmail, make sure you\'re using an App Password, not your regular password.');
    } else if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT') {
      throw new Error(`SMTP Connection failed. Please check your SMTP_HOST and SMTP_PORT. Error: ${error.message}`);
    } else if (error.code === 'EENVELOPE') {
      throw new Error(`Invalid email address. Error: ${error.message}`);
    }
    
    throw error;
  }
}

// Send order confirmation to customer
export async function sendOrderConfirmation(data: OrderEmailData): Promise<void> {
  const html = generateOrderConfirmationEmail(data);
  await sendEmail(
    data.customerEmail,
    `Order Confirmation - Order #${data.orderId}`,
    html
  );
}

// Send order notification to admin
export async function sendAdminOrderNotification(data: AdminEmailData): Promise<void> {
  const html = generateAdminNotificationEmail(data);
  const adminEmail = process.env.ADMIN_EMAIL || 'ahmed@tneen.cloud';
  await sendEmail(
    adminEmail,
    `New Order Received - Order #${data.orderId}`,
    html
  );
}

// Order status update email data interface
export interface OrderStatusUpdateData {
  orderId: string;
  customerName: string;
  customerEmail: string;
  oldStatus: string;
  newStatus: string;
  orderDate: string;
  total: number;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
}

// Generate order status update email for customer
export function generateOrderStatusUpdateEmail(data: OrderStatusUpdateData): string {
  const statusMessages: Record<string, { title: string; message: string; color: string }> = {
    pending: { title: 'Order Pending', message: 'Your order is pending and will be processed shortly.', color: '#f59e0b' },
    confirmed: { title: 'Order Confirmed', message: 'Your order has been confirmed and is being prepared.', color: '#3b82f6' },
    processing: { title: 'Order Processing', message: 'Your order is being processed and prepared for shipment.', color: '#8b5cf6' },
    shipped: { title: 'Order Shipped', message: 'Your order has been shipped and is on its way to you!', color: '#6366f1' },
    delivered: { title: 'Order Delivered', message: 'Your order has been delivered. Thank you for shopping with us!', color: '#10b981' },
    cancelled: { title: 'Order Cancelled', message: 'Your order has been cancelled. If you have any questions, please contact us.', color: '#ef4444' },
  };

  const statusInfo = statusMessages[data.newStatus.toLowerCase()] || {
    title: `Order ${data.newStatus}`,
    message: `Your order status has been updated to ${data.newStatus}.`,
    color: '#6b7280',
  };

  const itemsHtml = data.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">$${item.price.toFixed(2)}</td>
    </tr>
  `
    )
    .join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Status Update - ${data.orderId}</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, ${statusInfo.color} 0%, ${statusInfo.color}dd 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0;">${statusInfo.title}</h1>
    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Order #${data.orderId}</p>
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
    <p>Dear ${data.customerName},</p>
    
    <p>${statusInfo.message}</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${statusInfo.color};">
      <p style="margin: 0;"><strong>Order ID:</strong> ${data.orderId}</p>
      <p style="margin: 5px 0 0 0;"><strong>Previous Status:</strong> ${data.oldStatus}</p>
      <p style="margin: 5px 0 0 0;"><strong>New Status:</strong> <span style="color: ${statusInfo.color}; font-weight: bold;">${data.newStatus}</span></p>
      <p style="margin: 5px 0 0 0;"><strong>Order Date:</strong> ${data.orderDate}</p>
      <p style="margin: 5px 0 0 0;"><strong>Total Amount:</strong> $${data.total.toFixed(2)}</p>
    </div>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: ${statusInfo.color};">Order Items</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f3f4f6;">
            <th style="padding: 10px; text-align: left; border-bottom: 2px solid #e5e7eb;">Product</th>
            <th style="padding: 10px; text-align: center; border-bottom: 2px solid #e5e7eb;">Qty</th>
            <th style="padding: 10px; text-align: right; border-bottom: 2px solid #e5e7eb;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
    </div>
    
    <p>If you have any questions about your order, please contact us at <a href="mailto:info@tneenlaptops.com" style="color: #2563eb;">info@tneenlaptops.com</a></p>
    
    <p>Thank you for shopping with us!</p>
    
    <p style="margin-top: 30px;">
      Best regards,<br>
      <strong>Tneen Electronics Store</strong>
    </p>
  </div>
</body>
</html>
  `;
}

// Send order status update email to customer
export async function sendOrderStatusUpdate(data: OrderStatusUpdateData): Promise<void> {
  const html = generateOrderStatusUpdateEmail(data);
  await sendEmail(
    data.customerEmail,
    `Order Status Update - Order #${data.orderId} - ${data.newStatus}`,
    html
  );
}

// Send order status update notification to admin
export async function sendAdminStatusUpdateNotification(data: OrderStatusUpdateData): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL || 'ahmed@tneen.cloud';
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Status Updated - ${data.orderId}</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0;">Order Status Updated</h1>
    <p style="color: #d1d5db; margin: 10px 0 0 0;">Order #${data.orderId}</p>
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
    <p>Order status has been updated:</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <p><strong>Order ID:</strong> ${data.orderId}</p>
      <p><strong>Customer:</strong> ${data.customerName} (${data.customerEmail})</p>
      <p><strong>Previous Status:</strong> ${data.oldStatus}</p>
      <p><strong>New Status:</strong> <span style="color: #2563eb; font-weight: bold;">${data.newStatus}</span></p>
      <p><strong>Total Amount:</strong> $${data.total.toFixed(2)}</p>
    </div>
    
    <p style="margin-top: 30px;">
      <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001'}/admin/orders" 
         style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
        View Order in Admin Panel
      </a>
    </p>
  </div>
</body>
</html>
  `;
  
  await sendEmail(
    adminEmail,
    `Order Status Updated - Order #${data.orderId} - ${data.newStatus}`,
    html
  );
}

