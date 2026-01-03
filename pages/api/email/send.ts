import type { NextApiRequest, NextApiResponse } from 'next';
import { sendEmail, sendOrderConfirmation, sendAdminOrderNotification } from '../../../lib/email';
import { OrderEmailData, AdminEmailData } from '../../../lib/email';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Log environment check
    console.log('📧 Email API called - Environment check:');
    console.log('   SMTP_HOST:', process.env.SMTP_HOST || 'NOT SET');
    console.log('   SMTP_PORT:', process.env.SMTP_PORT || 'NOT SET');
    console.log('   SMTP_USER:', process.env.SMTP_USER ? `${process.env.SMTP_USER.substring(0, 3)}***` : 'NOT SET');
    console.log('   SMTP_PASSWORD:', process.env.SMTP_PASSWORD ? '***SET***' : 'NOT SET');
    console.log('   ADMIN_EMAIL:', process.env.ADMIN_EMAIL || 'NOT SET (using default: ahmed@tneen.cloud)');

    const { type, data } = req.body;

    switch (type) {
      case 'order_confirmation':
        await sendOrderConfirmation(data as OrderEmailData);
        break;
      
      case 'admin_notification':
        await sendAdminOrderNotification(data as AdminEmailData);
        break;
      
      case 'custom':
        const { to, subject, html, text } = data;
        await sendEmail(to, subject, html, text);
        break;
      
      case 'test':
        // Test email configuration
        const testTo = data?.to || process.env.ADMIN_EMAIL || 'ahmed@tneen.cloud';
        await sendEmail(
          testTo,
          'Test Email from Tneen Store',
          '<h1>Test Email</h1><p>If you receive this, your email configuration is working correctly!</p>',
          'Test Email - If you receive this, your email configuration is working correctly!'
        );
        break;
      
      default:
        return res.status(400).json({ error: 'Invalid email type. Use: order_confirmation, admin_notification, custom, or test' });
    }

    res.status(200).json({ message: 'Email sent successfully' });
  } catch (error: any) {
    console.error('❌ Email API error:', error);
    res.status(500).json({ 
      error: 'Failed to send email', 
      details: error.message,
      code: error.code,
      command: error.command
    });
  }
}
