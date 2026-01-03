/**
 * Sifalo Pay Payment Gateway Integration
 * Documentation: https://api.sifalopay.com
 */

export interface SifaloPayCheckoutRequest {
  amount: string;
  gateway: 'checkout';
  currency: 'USD';
  return_url: string;
  order_id?: string;
}

export interface SifaloPayCheckoutResponse {
  key: string;
  token: string;
}

export interface SifaloPayVerifyRequest {
  sid?: string;
  order_id?: string;
}

export interface SifaloPayVerifyResponse {
  sid: string;
  account: string;
  payment_type: string;
  amount: string;
  status: 'success' | 'failure' | 'pending';
  code: number;
}

export interface SifaloPayError {
  code: string;
  response: string;
  sid?: string;
}

/**
 * Get Sifalo Pay API credentials from environment variables
 */
export function getSifaloPayCredentials(): { username: string; password: string } {
  const username = process.env.SIFALOPAY_USERNAME || '';
  const password = process.env.SIFALOPAY_PASSWORD || '';
  
  if (!username || !password) {
    throw new Error('Sifalo Pay credentials not configured. Please set SIFALOPAY_USERNAME and SIFALOPAY_PASSWORD environment variables.');
  }
  
  return { username, password };
}

/**
 * Create Basic Auth header for Sifalo Pay API
 */
export function createBasicAuthHeader(username: string, password: string): string {
  const credentials = Buffer.from(`${username}:${password}`).toString('base64');
  return `Basic ${credentials}`;
}

/**
 * Initiate Sifalo Pay Checkout (for redirect flow)
 */
export async function initiateSifaloPayCheckout(
  amount: number,
  orderId: string,
  returnUrl: string
): Promise<SifaloPayCheckoutResponse> {
  const { username, password } = getSifaloPayCredentials();
  const authHeader = createBasicAuthHeader(username, password);
  
  const requestBody: SifaloPayCheckoutRequest = {
    amount: amount.toFixed(2),
    gateway: 'checkout',
    currency: 'USD',
    return_url: `${returnUrl}?order_id=${orderId}`,
    order_id: orderId,
  };
  
  const response = await fetch('https://api.sifalopay.com/gateway/', {
    method: 'POST',
    headers: {
      'Authorization': authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });
  
  if (!response.ok) {
    const error: SifaloPayError = await response.json().catch(() => ({
      code: 'ERROR',
      response: 'Failed to initiate payment',
    }));
    throw new Error(error.response || 'Failed to initiate payment');
  }
  
  const data: SifaloPayCheckoutResponse = await response.json();
  return data;
}

/**
 * Process e-Wallet Payment (for same-page payment)
 */
export interface SifaloPayEWalletRequest {
  account: string;
  gateway: 'waafi' | 'edahab';
  amount: string;
  currency: 'USD' | 'SLSH';
  order_id?: string;
}

export interface SifaloPayEWalletResponse {
  code: string;
  sid: string;
  response: string;
}

export async function processEWalletPayment(
  account: string,
  gateway: 'waafi' | 'edahab',
  amount: number,
  orderId: string
): Promise<SifaloPayEWalletResponse> {
  const { username, password } = getSifaloPayCredentials();
  const authHeader = createBasicAuthHeader(username, password);
  
  const requestBody: SifaloPayEWalletRequest = {
    account,
    gateway,
    amount: amount.toFixed(2),
    currency: 'USD',
    order_id: orderId,
  };
  
  const response = await fetch('https://api.sifalopay.com/gateway/', {
    method: 'POST',
    headers: {
      'Authorization': authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });
  
  if (!response.ok) {
    const error: SifaloPayError = await response.json().catch(() => ({
      code: 'ERROR',
      response: 'Failed to process payment',
    }));
    throw new Error(error.response || 'Failed to process payment');
  }
  
  const data: SifaloPayEWalletResponse = await response.json();
  return data;
}

/**
 * Verify Sifalo Pay Transaction
 */
export async function verifySifaloPayTransaction(
  sid?: string,
  orderId?: string
): Promise<SifaloPayVerifyResponse> {
  const { username, password } = getSifaloPayCredentials();
  const authHeader = createBasicAuthHeader(username, password);
  
  const requestBody: SifaloPayVerifyRequest = {};
  if (sid) {
    requestBody.sid = sid;
  } else if (orderId) {
    requestBody.order_id = orderId;
  } else {
    throw new Error('Either sid or order_id must be provided');
  }
  
  const response = await fetch('https://api.sifalopay.com/gateway/verify.php', {
    method: 'POST',
    headers: {
      'Authorization': authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });
  
  if (!response.ok) {
    const error: SifaloPayError = await response.json().catch(() => ({
      code: 'ERROR',
      response: 'Failed to verify transaction',
    }));
    throw new Error(error.response || 'Failed to verify transaction');
  }
  
  const data: SifaloPayVerifyResponse = await response.json();
  return data;
}

/**
 * Get Sifalo Pay Checkout URL
 */
export function getSifaloPayCheckoutUrl(key: string, token: string): string {
  return `https://pay.sifalo.com/checkout/?key=${encodeURIComponent(key)}&token=${encodeURIComponent(token)}`;
}

