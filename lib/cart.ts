import { CartItem, Product } from './types';

/**
 * Get cart from localStorage
 */
export async function getCartFromStorage(): Promise<CartItem[]> {
  if (typeof window === 'undefined') return [];
  
  try {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
  } catch {
    return [];
  }
}

/**
 * Save cart to localStorage
 */
async function saveCart(cart: CartItem[]): Promise<void> {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem('cart', JSON.stringify(cart));
  } catch (error) {
    console.error('Failed to save cart:', error);
  }
}

/**
 * Add product to cart
 */
export async function addToCart(product: Product, quantity: number = 1): Promise<CartItem[]> {
  if (typeof window === 'undefined') return [];

  const cart = await getCartFromStorage();
  const existingItem = cart.find(item => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({ ...product, quantity });
  }

  await saveCart(cart);
  return cart;
}

/**
 * Remove product from cart
 */
export async function removeFromCart(productId: string): Promise<CartItem[]> {
  if (typeof window === 'undefined') return [];

  const cart = await getCartFromStorage();
  const updatedCart = cart.filter(item => item.id !== productId);
  await saveCart(updatedCart);
  return updatedCart;
}

/**
 * Update cart item quantity
 */
export async function updateCartItemQuantity(productId: string, quantity: number): Promise<CartItem[]> {
  if (typeof window === 'undefined') return [];

  const cart = await getCartFromStorage();
  const updatedCart = cart.map(item =>
    item.id === productId ? { ...item, quantity } : item
  ).filter(item => item.quantity > 0);
  await saveCart(updatedCart);
  return updatedCart;
}

export function getCartTotal(cart: CartItem[]): number {
  return cart.reduce((total, item) => {
    return total + item.price * item.quantity;
  }, 0);
}

export function getCartItemCount(cart: CartItem[]): number {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

export async function clearCart(): Promise<void> {
  if (typeof window === 'undefined') return;

  // Clear localStorage
  localStorage.removeItem('cart');
}

