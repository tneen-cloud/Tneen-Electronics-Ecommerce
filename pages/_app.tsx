import type { AppProps } from 'next/app';
import { useEffect } from 'react';
import Layout from '../components/Layout';
import '../styles/globals.css';
import { requestNotificationPermission, getFCMToken, onMessageListener } from '../lib/firebase';

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => {
    // Register Firebase service worker and request notification permission
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      // Register Firebase messaging service worker
      navigator.serviceWorker
        .register('/firebase-messaging-sw.js')
        .then((registration) => {
          console.log('Firebase messaging service worker registered:', registration);
        })
        .catch((error) => {
          console.error('Service worker registration failed:', error);
        });

      // Request notification permission and register token
      const registerNotifications = async () => {
        try {
          const token = await requestNotificationPermission();
          if (token) {
            // Register token with backend
            const userAgent = navigator.userAgent;
            const deviceType = /Mobile|Android|iPhone|iPad/.test(userAgent) ? 'mobile' : 'web';
            
            await fetch('/api/notifications/register', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                token,
                deviceType,
                userAgent,
              }),
            });
            console.log('FCM token registered successfully');
          }
        } catch (error) {
          console.error('Error registering notifications:', error);
        }
      };

      // Wait a bit before registering to ensure service worker is ready
      setTimeout(registerNotifications, 2000);

      // Listen for foreground messages
      onMessageListener()
        .then((payload) => {
          if (payload) {
            console.log('Foreground message received:', payload);
            // Show notification manually in foreground
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification(payload.notification?.title || 'New Notification', {
                body: payload.notification?.body || '',
                icon: payload.notification?.icon || '/LOGO.png',
                badge: '/LOGO.png',
                tag: payload.data?.tag || 'default',
              });
            }
          }
        })
        .catch((error) => {
          console.error('Error listening for messages:', error);
        });
    }
  }, []);

  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}

