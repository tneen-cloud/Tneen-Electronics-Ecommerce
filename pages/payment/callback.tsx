import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { clearCart } from '../../lib/cart';

export default function PaymentCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'failure' | 'pending'>('loading');
  const [message, setMessage] = useState('');
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    const verifyPayment = async () => {
      const { sid, order_id } = router.query;

      if (!sid && !order_id) {
        setStatus('failure');
        setMessage('No transaction ID found. Please contact support if you completed the payment.');
        return;
      }

      const transactionId = sid as string || order_id as string;
      setOrderId(order_id as string || '');

      try {
        const response = await fetch('/api/payment/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sid: sid as string,
            order_id: order_id as string,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to verify payment');
        }

        const verificationData = await response.json();

        if (verificationData.status === 'success' && verificationData.code === 601) {
          setStatus('success');
          setMessage('Payment successful! Your order has been confirmed.');
          
          // Clear cart on successful payment
          clearCart();
          window.dispatchEvent(new Event('cartUpdated'));
          
          // Order is already saved in database via checkout page
          // No need to update localStorage
        } else if (verificationData.status === 'pending') {
          setStatus('pending');
          setMessage('Your payment is pending approval. We will notify you once it is confirmed.');
        } else {
          setStatus('failure');
          setMessage(verificationData.response || 'Payment failed. Please try again.');
        }
      } catch (error) {
        console.error('Payment verification error:', error);
        setStatus('failure');
        setMessage('Failed to verify payment. Please contact support with your transaction ID: ' + transactionId);
      }
    };

    if (router.isReady) {
      verifyPayment();
    }
  }, [router.isReady, router.query]);

  return (
    <div className="container mx-auto px-4 py-8 pb-20 md:pb-8 min-h-screen flex items-center justify-center">
      <div className="max-w-md w-full">
        <div className="card p-8 text-center">
          {status === 'loading' && (
            <>
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <h2 className="text-2xl font-bold mb-2">Verifying Payment...</h2>
              <p className="text-gray-600">Please wait while we verify your payment.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-green-600 mb-2">Payment Successful!</h2>
              <p className="text-gray-600 mb-6">{message}</p>
              {orderId && (
                <p className="text-sm text-gray-500 mb-6">Order ID: {orderId}</p>
              )}
              <div className="space-y-3">
                <Link href="/" className="block btn-primary">
                  Continue Shopping
                </Link>
              </div>
            </>
          )}

          {status === 'pending' && (
            <>
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-yellow-600 mb-2">Payment Pending</h2>
              <p className="text-gray-600 mb-6">{message}</p>
              {orderId && (
                <p className="text-sm text-gray-500 mb-6">Order ID: {orderId}</p>
              )}
              <Link href="/" className="btn-primary">
                Return to Home
              </Link>
            </>
          )}

          {status === 'failure' && (
            <>
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-red-600 mb-2">Payment Failed</h2>
              <p className="text-gray-600 mb-6">{message}</p>
              <div className="space-y-3">
                <Link href="/cart" className="block btn-primary">
                  Try Again
                </Link>
                <Link href="/" className="block btn-secondary">
                  Return to Home
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

