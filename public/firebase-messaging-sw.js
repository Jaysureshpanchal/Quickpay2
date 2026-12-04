
importScripts(
  "https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js"
);

importScripts(
  "https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js"
);

// Firebase Web App configuration
firebase.initializeApp({
  apiKey: "AIzaSyDz-l6XsEX2Gcawf62eKDNXyWAvqXwCsls",
  authDomain: "quickpay-49189.firebaseapp.com",
  projectId: "quickpay-49189",
  storageBucket: "quickpay-49189.firebasestorage.app",
  messagingSenderId: "526872351935",
  appId: "1:526872351935:web:61b4fd78ce53e5e7e0220a",
});

// Initialize Firebase Cloud Messaging
const messaging = firebase.messaging();

// ==========================================
// BACKGROUND NOTIFICATIONS
// ==========================================

messaging.onBackgroundMessage((payload) => {
  console.log(
    "QuickPay background message:",
    payload
  );

  // Notification messages may already be displayed
  // automatically by Firebase.
  // Avoid displaying duplicates.
  if (payload.notification) {
    return;
  }

  const title =
    payload.data?.title ||
    "QuickPay Notification";

  const options = {
    body:
      payload.data?.body ||
      "You have a new QuickPay notification.",

    icon: "/favicon.ico",

    badge: "/favicon.ico",

    tag:
      payload.data?.notificationId ||
      "quickpay-payment",

    data: {
      url: self.location.origin,
    },
  };

  self.registration.showNotification(
    title,
    options
  );
});

// ==========================================
// OPEN QUICKPAY WHEN NOTIFICATION IS CLICKED
// ==========================================

self.addEventListener(
  "notificationclick",
  (event) => {
    event.notification.close();

    const destination =
      event.notification.data?.url ||
      self.location.origin;

    // Only navigate within the QuickPay origin.
    const targetUrl = new URL(
      destination,
      self.location.origin
    );

    if (targetUrl.origin !== self.location.origin) {
      return;
    }

    event.waitUntil(
      (async () => {
        const windows =
          await clients.matchAll({
            type: "window",
            includeUncontrolled: true,
          });

        for (const client of windows) {
          if (
            client.url.startsWith(
              self.location.origin
            )
          ) {
            await client.focus();
            await client.navigate(targetUrl.href);
            return;
          }
        }

        await clients.openWindow(
          targetUrl.href
        );
      })()
    );
  }
);
