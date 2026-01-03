import { getDbPool } from './db';
import { GoogleAuth } from 'google-auth-library';
import * as path from 'path';
import * as fs from 'fs';

// Firebase project ID
const PROJECT_ID = 'tneen-electronics';
const FCM_ENDPOINT = `https://fcm.googleapis.com/v1/projects/${PROJECT_ID}/messages:send`;

// Service account file name in project root
const SERVICE_ACCOUNT_FILE = 'tneen-electronics-firebase-adminsdk-fbsvc-b75f11817c.json';

// Initialize Google Auth
let auth: GoogleAuth | null = null;

function getAuth(): GoogleAuth {
  if (!auth) {
    let authOptions: any = {
      scopes: ['https://www.googleapis.com/auth/firebase.messaging'],
      projectId: PROJECT_ID,
    };

    // Priority 1: Use GOOGLE_APPLICATION_CREDENTIALS environment variable if set
    if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      authOptions.keyFile = process.env.GOOGLE_APPLICATION_CREDENTIALS;
    } else {
      // Priority 2: Try to use the service account file in project root
      const projectRoot = process.cwd();
      const serviceAccountPath = path.join(projectRoot, SERVICE_ACCOUNT_FILE);
      
      if (fs.existsSync(serviceAccountPath)) {
        authOptions.keyFile = serviceAccountPath;
        console.log(`Using service account file: ${serviceAccountPath}`);
      } else {
        // Priority 3: Use Application Default Credentials (for Google Cloud environments)
        console.log('Service account file not found, using Application Default Credentials');
      }
    }

    auth = new GoogleAuth(authOptions);
  }
  return auth;
}

/**
 * Get OAuth 2.0 access token
 */
async function getAccessToken(): Promise<string> {
  try {
    const authClient = getAuth();
    const client = await authClient.getClient();
    const accessToken = await client.getAccessToken();
    
    if (!accessToken.token) {
      throw new Error('Failed to get access token');
    }
    
    return accessToken.token;
  } catch (error: any) {
    console.error('Error getting access token:', error);
    throw new Error('Failed to authenticate with Firebase: ' + error.message);
  }
}

/**
 * Send push notification to all active FCM tokens using HTTP v1 API
 */
export async function sendPushNotification(
  title: string,
  body: string,
  data?: Record<string, any>,
  targetUserId?: number,
  targetDeviceType?: string
): Promise<{ sent: number; failed: number }> {
  try {
    const pool = getDbPool();

    // Build query to get tokens
    let query = 'SELECT token FROM fcm_tokens WHERE is_active = TRUE';
    const params: any[] = [];

    if (targetUserId) {
      query += ' AND user_id = ?';
      params.push(targetUserId);
    }

    if (targetDeviceType) {
      query += ' AND device_type = ?';
      params.push(targetDeviceType);
    }

    const [tokens] = await pool.execute(query, params);
    const tokenList = Array.isArray(tokens) ? tokens : [];

    if (tokenList.length === 0) {
      console.log('No active FCM tokens found');
      return { sent: 0, failed: 0 };
    }

    // Get OAuth 2.0 access token
    let accessToken: string;
    try {
      accessToken = await getAccessToken();
    } catch (error: any) {
      console.error('Failed to get access token:', error.message);
      return { sent: 0, failed: tokenList.length };
    }

    let sent = 0;
    let failed = 0;

    // Convert data to string format (HTTP v1 doesn't support nested JSON)
    const dataPayload: Record<string, string> = {};
    if (data) {
      for (const [key, value] of Object.entries(data)) {
        if (typeof value === 'object') {
          dataPayload[key] = JSON.stringify(value);
        } else {
          dataPayload[key] = String(value);
        }
      }
    }

    // Send to each token
    for (const row of tokenList as any[]) {
      const fcmToken = row.token;

      // HTTP v1 API message format
      const message = {
        message: {
          token: fcmToken,
          notification: {
            title,
            body,
          },
          data: Object.keys(dataPayload).length > 0 ? dataPayload : undefined,
          webpush: {
            notification: {
              title,
              body,
              icon: '/LOGO.png',
              badge: '/LOGO.png',
            },
            fcm_options: {
              link: data?.url || '/',
            },
          },
          android: {
            notification: {
              title,
              body,
              click_action: data?.url || '/',
            },
          },
          apns: {
            payload: {
              aps: {
                alert: {
                  title,
                  body,
                },
                sound: 'default',
              },
            },
            fcm_options: {
              link: data?.url || '/',
            },
          },
        },
      };

      try {
        const response = await fetch(FCM_ENDPOINT, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(message),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error(`Failed to send push notification to token:`, errorText);
          failed++;
        } else {
          sent++;
        }
      } catch (error: any) {
        console.error(`Error sending push notification:`, error.message);
        failed++;
      }
    }

    return { sent, failed };
  } catch (error: any) {
    console.error('Error in sendPushNotification:', error);
    return { sent: 0, failed: 0 };
  }
}

/**
 * Create admin notification in database
 */
export async function createAdminNotification(
  type: string,
  title: string,
  message: string,
  data?: any
): Promise<void> {
  try {
    const pool = getDbPool();
    await pool.execute(
      'INSERT INTO admin_notifications (type, title, message, data) VALUES (?, ?, ?, ?)',
      [type, title, message, data ? JSON.stringify(data) : null]
    );
  } catch (error: any) {
    console.error('Error creating admin notification:', error);
  }
}
