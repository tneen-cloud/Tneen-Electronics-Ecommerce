import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { CartItem } from '../lib/types';
import { getCartFromStorage, getCartTotal, clearCart } from '../lib/cart';


export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });
  const [paymentInfo, setPaymentInfo] = useState({
    account: '',
    gateway: 'waafi' as 'waafi' | 'edahab',
  });

  useEffect(() => {
    const loadCart = async () => {
      const cartData = await getCartFromStorage();
      if (cartData.length === 0) {
        router.push('/cart');
        return;
      }
      setCart(cartData);
    };
    
    loadCart();
  }, [router]);

  const total = getCartTotal(cart);
  const currencySymbol = '$';
  const totalUSD = total;
  
  // Payment breakdown: 5% upfront (non-refundable), 95% on delivery
  const upfrontPayment = totalUSD * 0.05; // 5% upfront
  const deliveryPayment = totalUSD * 0.95; // 95% on delivery

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name.startsWith('customer_')) {
      const fieldName = name.replace('customer_', '');
      setCustomerInfo({
        ...customerInfo,
        [fieldName]: value,
      });
    } else if (name.startsWith('payment_')) {
      const fieldName = name.replace('payment_', '');
      setPaymentInfo({
        ...paymentInfo,
        [fieldName]: value,
      });
    }
  };

  const generateOrderId = () => {
    return `ORDER-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  };

  const handlePayment = async () => {
    setError('');
    setSuccess(false);
    
    // Validate customer info
    if (!customerInfo.name || !customerInfo.email || !customerInfo.phone || !customerInfo.address) {
      setError('Please fill in all customer information fields');
      return;
    }

    // Validate payment info (only if order has a cost)
    if (totalUSD > 0) {
      if (!paymentInfo.account || !paymentInfo.gateway) {
        setError('Please enter your mobile wallet account number and select payment method');
        return;
      }

      // Validate account number format
      const accountNumber = paymentInfo.account.replace(/\s+/g, '');
      if (paymentInfo.gateway === 'waafi' && !accountNumber.startsWith('63')) {
        setError('ZAAD account number must start with 63');
        return;
      }
      if (paymentInfo.gateway === 'edahab' && !accountNumber.startsWith('65')) {
        setError('Edahab account number must start with 65');
        return;
      }
      if (!/^[0-9]{9,15}$/.test(accountNumber)) {
        setError('Please enter a valid mobile wallet account number');
        return;
      }
    }

    setLoading(true);

    try {
      const orderId = generateOrderId();
      let transactionId = 'FREE-ORDER';
      let paymentResult = null;

      // If order is free ($0), skip payment processing
      if (totalUSD > 0 && upfrontPayment > 0) {
        // Process 5% upfront payment
        const response = await fetch('/api/payment/process', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            account: paymentInfo.account.replace(/\s+/g, ''),
            gateway: paymentInfo.gateway,
            amount: upfrontPayment,
            orderId,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to process payment');
        }

        paymentResult = await response.json();

        // Check payment status
        if (paymentResult.code === '601' && paymentResult.response.includes('Processed')) {
          // Payment successful
          transactionId = paymentResult.sid;
        } else if (paymentResult.code === '601' && paymentResult.response.includes('pending')) {
          setError('Payment is pending approval. Please wait for confirmation.');
          setLoading(false);
          return;
        } else if (paymentResult.response.includes('insufficient balance')) {
          setError('Insufficient balance in your account. Please check your wallet balance.');
          setLoading(false);
          return;
        } else {
          setError(paymentResult.response || 'Payment failed. Please try again.');
          setLoading(false);
          return;
        }
      } else {
        // Free order - no payment needed
        console.log('Free order - skipping payment processing');
      }
      
      // Save order to database (for both paid and free orders)
      const orderItems = cart.map(item => ({
        product_id: parseInt(item.id),
        product_name: item.name,
        product_price: item.price || 0,
        quantity: item.quantity,
        subtotal: (item.price || 0) * item.quantity,
      }));

      const orderResponse = await fetch('/api/orders/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: orderId,
          customer_name: customerInfo.name,
          customer_email: customerInfo.email,
          customer_phone: customerInfo.phone,
          customer_address: customerInfo.address,
          payment_method: totalUSD > 0 ? paymentInfo.gateway : 'free',
          payment_account: totalUSD > 0 ? paymentInfo.account : 'N/A',
          transaction_id: transactionId,
          total_amount: totalUSD,
          upfront_payment: upfrontPayment,
          delivery_payment: deliveryPayment,
          currency: 'USD',
          payment_status: totalUSD > 0 ? '5% paid upfront, 95% on delivery' : 'Free order - No payment required',
          items: orderItems,
        }),
      });

      if (!orderResponse.ok) {
        throw new Error('Failed to save order');
      }

      // Clear cart
      await clearCart();
      window.dispatchEvent(new Event('cartUpdated'));

      setTransactionId(transactionId);
      setSuccess(true);
      setError('');
      
      // Redirect to home page after 2 seconds
      setTimeout(() => {
        router.push('/');
      }, 2000);
    } catch (err: any) {
      console.error('Payment error:', err);
      setError(err.message || 'Failed to process payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0 && !success) {
    return (
      <div className="container mx-auto px-4 py-8 pb-20 md:pb-8 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
          <Link href="/products" className="btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="container mx-auto px-4 py-8 pb-20 md:pb-8 min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full">
          <div className="card p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-green-600 mb-2">Order Confirmed!</h2>
            <p className="text-gray-600 mb-4">
              {totalUSD > 0 
                ? 'Your 5% upfront payment has been processed successfully.'
                : 'Your free order has been placed successfully.'}
            </p>
            {transactionId && transactionId !== 'FREE-ORDER' && (
              <p className="text-sm text-gray-500 mb-4">Transaction ID: {transactionId}</p>
            )}
            {totalUSD > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-left">
                <p className="text-sm text-yellow-800 font-semibold mb-2">Payment Information:</p>
                <p className="text-sm text-yellow-700">
                  • 5% upfront payment: <strong>${upfrontPayment.toFixed(2)}</strong> (Non-refundable) ✓
                </p>
                <p className="text-sm text-yellow-700">
                  • 95% on delivery: <strong>${deliveryPayment.toFixed(2)}</strong> (Pay when you receive your order)
                </p>
              </div>
            )}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                <strong>✓ Order placed successfully!</strong>
              </p>
              <p className="text-sm text-blue-700 mt-1">
                A confirmation email has been sent to your email address.
              </p>
              <p className="text-sm text-blue-600 mt-2 animate-pulse">
                Redirecting to home page...
              </p>
            </div>
            <div className="space-y-3">
              <Link href="/" className="block btn-primary">
                Go to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 pb-20 md:pb-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Customer Information */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold mb-6">Customer Information</h2>
          
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="customer_name" className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                id="customer_name"
                name="customer_name"
                type="text"
                value={customerInfo.name}
                onChange={handleInputChange}
                className="input-field"
                placeholder="John Doe"
                required
              />
            </div>

            <div>
              <label htmlFor="customer_email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                id="customer_email"
                name="customer_email"
                type="email"
                value={customerInfo.email}
                onChange={handleInputChange}
                className="input-field"
                placeholder="john@example.com"
                required
              />
            </div>

            <div>
              <label htmlFor="customer_phone" className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number *
              </label>
              <input
                id="customer_phone"
                name="customer_phone"
                type="tel"
                value={customerInfo.phone}
                onChange={handleInputChange}
                className="input-field"
                placeholder="+252 65 000 0000"
                required
              />
            </div>

            <div>
              <label htmlFor="customer_address" className="block text-sm font-medium text-gray-700 mb-2">
                Delivery Address *
              </label>
              <textarea
                id="customer_address"
                name="customer_address"
                value={customerInfo.address}
                onChange={handleInputChange}
                className="input-field"
                rows={3}
                placeholder="Street address, City, Country"
                required
              />
            </div>

            {/* Payment Information */}
            <div className="border-t pt-6 mt-6">
              <h3 className="text-lg font-semibold mb-4">Payment Information</h3>
              
              
              <div className="mb-4">
                <label htmlFor="payment_gateway" className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method *
                </label>
                <select
                  id="payment_gateway"
                  name="payment_gateway"
                  value={paymentInfo.gateway}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                >
                  <option value="waafi">ZAAD (Waafi) - starts with 63</option>
                  <option value="edahab">Edahab - starts with 65</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Select your mobile wallet provider
                </p>
              </div>

              <div>
                <label htmlFor="payment_account" className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Wallet Account Number *
                </label>
                <input
                  id="payment_account"
                  name="payment_account"
                  type="text"
                  value={paymentInfo.account}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder={paymentInfo.gateway === 'waafi' ? '63xxxxxxx' : '65xxxxxxx'}
                  required
                  pattern={paymentInfo.gateway === 'waafi' ? '63[0-9]+' : '65[0-9]+'}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {paymentInfo.gateway === 'waafi' ? 'ZAAD account numbers start with 63' : 'Edahab account numbers start with 65'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold mb-6">Order Summary</h2>

          <div className="space-y-4 mb-6">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between items-center border-b pb-4">
                <div className="flex-1">
                  <h3 className="font-medium">{item.name}</h3>
                  <p className="text-sm text-gray-600">
                    Quantity: {item.quantity} × {currencySymbol} {item.price || 0}
                  </p>
                </div>
                <div className="font-semibold">
                  {currencySymbol} {((item.price || 0) * item.quantity).toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t pt-4 space-y-3">
            <div className="flex justify-between text-lg">
              <span>Subtotal:</span>
              <span>{currencySymbol} {total.toLocaleString()}</span>
            </div>
            
            <div className="border-t pt-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Upfront Payment (5%):</span>
                <span className="font-semibold text-red-600">${upfrontPayment.toFixed(2)}</span>
              </div>
              <p className="text-xs text-red-600">* Non-refundable</p>
              
              <div className="flex justify-between text-sm pt-2">
                <span className="text-gray-600">On Delivery (95%):</span>
                <span className="font-semibold">${deliveryPayment.toFixed(2)}</span>
              </div>
              <p className="text-xs text-gray-500">* Pay when you receive your order</p>
            </div>

            <div className="border-t pt-3 flex justify-between text-lg font-bold">
              <span>Total (USD):</span>
              <span className="text-primary-600">${totalUSD.toFixed(2)}</span>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4 space-y-2">
              <p className="text-xs text-blue-800">
                <strong>Payment Terms:</strong> You will pay 5% upfront now (${upfrontPayment.toFixed(2)}) which is non-refundable. 
                The remaining 95% (${deliveryPayment.toFixed(2)}) will be collected when your order is delivered.
              </p>
              <p className="text-xs text-blue-800">
                <strong>Shipping:</strong> Free shipping with 1-10 days delivery to your doorstep.
              </p>
            </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={loading}
            className="w-full mt-6 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing Payment...
              </span>
            ) : (
              `Pay $${upfrontPayment.toFixed(2)} USD Now (5% Upfront)`
            )}
          </button>

          <Link href="/cart" className="block text-center mt-4 text-primary-600 hover:text-primary-700">
            ← Back to Cart
          </Link>
        </div>
      </div>
    </div>
  );
}

