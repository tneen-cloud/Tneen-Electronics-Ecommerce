import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, Messaging } from 'firebase/messaging';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDh-rZPOX-MFRV0gyWwzIhfDjSgX6_AHXw",
  authDomain: "tneen-electronics.firebaseapp.com",
  projectId: "tneen-electronics",
  storageBucket: "tneen-electronics.firebasestorage.app",
  messagingSenderId: "699354530554",
  appId: "1:699354530554:web:ac27a65f56f51e4ab07f43",
  measurementId: "G-8HWT665WQ1"
};

// Initialize Firebase
let app: FirebaseApp | undefined;
if (typeof window !== 'undefined') {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApps()[0];
  }
}

// Get FCM messaging instance (only in browser)
let messaging: Messaging | null = null;
if (typeof window !== 'undefined' && 'serviceWorker' in navigator && app) {
  try {
    messaging = getMessaging(app);
  } catch (error) {
    console.error('Firebase messaging initialization error:', error);
  }
}

// Request notification permission and get FCM token
export async function requestNotificationPermission(): Promise<string | null> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    console.log('This browser does not support notifications');
    return null;
  }

  if (Notification.permission === 'granted') {
    return await getFCMToken();
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      return await getFCMToken();
    }
  }

  return null;
}

// Get FCM token
export async function getFCMToken(): Promise<string | null> {
  if (!messaging) {
    console.error('Firebase messaging is not initialized');
    return null;
  }

  try {
    // VAPID key - Get this from Firebase Console > Project Settings > Cloud Messaging > Web Push certificates
    // Generate a key pair if you don't have one
    const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
    
    if (!vapidKey) {
      console.warn('NEXT_PUBLIC_FIREBASE_VAPID_KEY not set. Push notifications may not work.');
      return null;
    }
    
    const token = await getToken(messaging, { vapidKey });
    if (token) {
      console.log('FCM Token:', token);
      return token;
    } else {
      console.log('No registration token available.');
      return null;
    }
  } catch (error) {
    console.error('An error occurred while retrieving token:', error);
    return null;
  }
}

// Listen for foreground messages
export function onMessageListener(): Promise<any> {
  return new Promise((resolve) => {
    if (!messaging) {
      resolve(null);
      return;
    }
    onMessage(messaging, (payload) => {
      console.log('Message received in foreground:', payload);
      resolve(payload);
    });
  });
}

export { messaging, app };

