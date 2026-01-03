import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { CartItem } from '../lib/types';
import {
  getCartFromStorage,
  removeFromCart,
  updateCartItemQuantity,
  getCartTotal,
  getCartItemCount,
} from '../lib/cart';

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);

  const loadCart = async () => {
    const cartData = await getCartFromStorage();
    setCart(cartData);
  };

  useEffect(() => {
    loadCart();
    
    const handleCartUpdate = () => {
      loadCart();
    };
    
    window.addEventListener('cartUpdated', handleCartUpdate);
    // Remove interval - only update on cartUpdated event, not polling
    // const interval = setInterval(loadCart, 1000);
    
    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
      // clearInterval(interval);
    };
  }, []);

  const handleRemove = async (productId: string) => {
    await removeFromCart(productId);
    await loadCart();
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const handleQuantityChange = async (productId: string, quantity: number) => {
    await updateCartItemQuantity(productId, quantity);
    await loadCart();
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const total = getCartTotal(cart);
  const currencySymbol = '$';

  if (cart.length === 0) {
    return (
      <>
        {/* Mobile Empty Cart */}
        <div className="md:hidden min-h-screen pb-20 flex flex-col items-center justify-center px-4">
          <div className="text-8xl mb-6">🛒</div>
          <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-gray-600 text-center mb-8">
            Looks like you have not added anything in your cart. Go ahead and explore top categories.
          </p>
          <Link href="/categories" className="btn-primary w-full max-w-xs">
            Explore Categories
          </Link>
        </div>

        {/* Desktop Empty Cart */}
        <div className="hidden md:block container mx-auto px-4 py-16">
          <div className="text-center max-w-md mx-auto">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-3xl font-bold mb-4">Your cart is empty</h2>
            <p className="text-gray-600 mb-8">
              Looks like you haven't added any items to your cart yet.
            </p>
            <Link href="/products" className="btn-primary">
              Browse Products
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Mobile Cart View */}
      <div className="md:hidden min-h-screen pb-20">
        {/* Header */}
        <div className="bg-white px-4 py-3 flex items-center justify-between sticky top-0 z-40 border-b">
          <div className="flex items-center space-x-3">
            <button onClick={() => router.back()} className="text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-lg font-bold">My Cart</h1>
          </div>
          <Link href="/voucher" className="text-primary-600 text-sm font-medium">
            Voucher Code
          </Link>
        </div>

        {/* Cart Items */}
        <div className="px-4 py-4 space-y-4">
          {cart.map(item => {
            const price = item.price || 0;
            return (
              <div key={item.id} className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex gap-4">
                  <Link href={`/products/${item.id}`} className="flex-shrink-0">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center">
                      <span className="text-3xl">💻</span>
                    </div>
                  </Link>
                  <div className="flex-1">
                    <Link href={`/products/${item.id}`}>
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                        {item.name}
                      </h3>
                    </Link>
                    <div className="mb-2">
                      <span className="text-base font-bold text-gray-900">${price.toLocaleString()}</span>
                      {price && (
                        <span className="ml-2 text-sm text-gray-500 line-through">
                          ${(price * 1.3).toFixed(2)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 border border-gray-200 rounded-lg px-2 py-1">
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          className="text-gray-600 w-6 h-6 flex items-center justify-center"
                        >
                          -
                        </button>
                        <span className="px-2 text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          className="text-gray-600 w-6 h-6 flex items-center justify-center"
                        >
                          +
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 border-2 border-primary-600 bg-primary-600 rounded flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <button
                          onClick={() => handleRemove(item.id)}
                          className="text-red-600"
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Info */}
        <div className="px-4 py-4 border-t bg-gray-50">
          <h3 className="font-semibold text-gray-900 mb-3">Order Info</h3>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>${total.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span className="text-green-600 font-semibold">Free (1-10 days)</span>
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t">
              <span>Total</span>
              <span className="text-primary-600">${total.toLocaleString()}</span>
            </div>
          </div>
          <Link href="/checkout" className="block w-full btn-primary text-center py-3">
            Checkout ({getCartItemCount(cart)})
          </Link>
        </div>
      </div>

      {/* Desktop Cart View */}
      <div className="hidden md:block container mx-auto px-4 py-8 pb-20 md:pb-8">
      <h1 className="text-4xl font-bold mb-8">Shopping Cart</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Cart Items */}
        <div className="flex-1">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-gray-600">
              {getCartItemCount(cart)} {getCartItemCount(cart) === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="space-y-4">
            {cart.map(item => {
              const price = item.price || 0;
              return (
                <div key={item.id} className="card p-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Link href={`/products/${item.id}`} className="flex-shrink-0">
                      <div className="bg-gradient-to-br from-primary-100 to-primary-200 w-24 h-24 rounded-lg flex items-center justify-center">
                        <div className="text-3xl">💻</div>
                      </div>
                    </Link>
                    
                    <div className="flex-1">
                      <Link href={`/products/${item.id}`}>
                        <h3 className="font-semibold text-lg mb-2 hover:text-primary-600">
                          {item.name}
                        </h3>
                      </Link>
                      <div className="text-sm text-gray-600 mb-4">
                        <div>Brand: {item.brand}</div>
                        {item.specs.processor && <div>CPU: {item.specs.processor}</div>}
                        {item.specs.ram && <div>RAM: {item.specs.ram}</div>}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                              className="w-8 h-8 rounded border border-gray-300 hover:bg-gray-100"
                            >
                              -
                            </button>
                            <span className="w-12 text-center font-medium">{item.quantity}</span>
                            <button
                              onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                              className="w-8 h-8 rounded border border-gray-300 hover:bg-gray-100"
                            >
                              +
                            </button>
                          </div>
                          <button
                            onClick={() => handleRemove(item.id)}
                            className="text-red-600 hover:text-red-700 text-sm font-medium"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="text-xl font-bold text-primary-600">
                          {currencySymbol} {(price * item.quantity).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:w-80">
          <div className="card p-6 sticky top-20">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({getCartItemCount(cart)} items)</span>
                <span>{currencySymbol} {total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="text-green-600 font-semibold">Free (1-10 days)</span>
              </div>
              <div className="border-t pt-3 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary-600">{currencySymbol} {total.toLocaleString()}</span>
              </div>
            </div>

            <Link href="/checkout" className="block btn-primary w-full mb-4 text-center">
              Proceed to Checkout
            </Link>
            
            <Link href="/products" className="block text-center text-primary-600 hover:text-primary-700 font-medium">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}

