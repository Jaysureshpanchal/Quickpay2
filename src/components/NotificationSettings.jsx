
import { useEffect, useState } from "react";
import {
  Bell,
  BellRing,
  LoaderCircle,
} from "lucide-react";

import {
  getToken,
  onMessage,
} from "firebase/messaging";

import { getFirebaseMessaging } from "../lib/firebase";
import { supabase } from "../lib/supabaseClient";

export default function NotificationSettings() {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // ==========================================
  // LISTEN FOR FOREGROUND NOTIFICATIONS
  // ==========================================

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};

    async function listenForNotifications() {
      try {
        const messaging = await getFirebaseMessaging();

        if (!active) return;

        unsubscribe = onMessage(messaging, async (payload) => {
          if (!active) return;

          console.log(
            "QuickPay foreground notification:",
            payload
          );

          const title =
            payload.data?.title ||
            payload.notification?.title ||
            "QuickPay Notification";

          const body =
            payload.data?.body ||
            payload.notification?.body ||
            "You received a QuickPay demo payment update.";

          // Display a message inside QuickPay.
          setMessage(`${title}: ${body}`);

          // Display a Windows/browser notification.
          try {
            if (
              "Notification" in window &&
              Notification.permission === "granted" &&
              "serviceWorker" in navigator
            ) {
              const registration =
                await navigator.serviceWorker.ready;

              await registration.showNotification(title, {
                body,
                icon: "/favicon.svg",
                tag:
                  payload.data?.notificationId ||
                  "quickpay-payment",
              });

              console.log(
                "QuickPay system notification displayed"
              );
            } else {
              console.warn(
                "Notification permission or service worker unavailable"
              );
            }
          } catch (notificationError) {
            console.error(
              "Unable to display system notification:",
              notificationError
            );
          }
        });
      } catch (err) {
        console.error(
          "QuickPay foreground listener error:",
          err
        );
      }
    }

    listenForNotifications();

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // ==========================================
  // REGISTER DEVICE FOR PUSH NOTIFICATIONS
  // ==========================================

  async function enableNotifications() {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (!supabase) {
        throw new Error("Supabase is not configured.");
      }

      if (
        !("Notification" in window) ||
        !("serviceWorker" in navigator)
      ) {
        throw new Error(
          "Your browser does not support web push notifications."
        );
      }

      if (!window.isSecureContext) {
        throw new Error(
          "Push notifications require HTTPS or localhost."
        );
      }

      const { data, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!data.user) {
        throw new Error("Please log in first.");
      }

      const permission =
        await Notification.requestPermission();

      if (permission !== "granted") {
        throw new Error(
          "Notification permission was not granted."
        );
      }

      const registration =
        await navigator.serviceWorker.register(
          "/firebase-messaging-sw.js"
        );

      const messaging = await getFirebaseMessaging();

      const vapidKey =
        import.meta.env.VITE_FIREBASE_VAPID_KEY;

      if (!vapidKey) {
        throw new Error(
          "Firebase VAPID key is missing."
        );
      }

      const token = await getToken(messaging, {
        vapidKey,
        serviceWorkerRegistration: registration,
      });

      if (!token) {
        throw new Error(
          "Firebase could not generate a push token."
        );
      }

      const deviceName =
        `${navigator.platform || "Browser"} - Web`;

      const {
        data: existing,
        error: lookupError,
      } = await supabase
        .from("push_tokens")
        .select("id")
        .eq("token", token)
        .maybeSingle();

      if (lookupError) throw lookupError;

      if (existing) {
        const { error: updateError } = await supabase
          .from("push_tokens")
          .update({
            device_name: deviceName,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("push_tokens")
          .insert({
            user_id: data.user.id,
            token,
            device_name: deviceName,
          });

        if (insertError) throw insertError;
      }

      setEnabled(true);
      setMessage(
        "This device is registered for QuickPay notifications!"
      );
    } catch (err) {
      console.error(
        "QuickPay notification error:",
        err
      );

      setError(
        err?.message || "Notification setup failed."
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // COMPONENT UI
  // ==========================================

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">

      <div className="flex items-center gap-3 mb-4">
        <div className="bg-emerald-100 p-3 rounded-xl">
          {enabled ? (
            <BellRing
              className="text-emerald-600"
              size={24}
            />
          ) : (
            <Bell
              className="text-emerald-600"
              size={24}
            />
          )}
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Push Notifications
          </h2>

          <p className="text-sm text-slate-500">
            Receive real-time demo payment alerts
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={enableNotifications}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold disabled:opacity-50 transition"
      >
        {loading ? (
          <>
            <LoaderCircle
              size={19}
              className="animate-spin"
            />
            Registering...
          </>
        ) : enabled ? (
          <>
            <BellRing size={19} />
            Register Notifications Again
          </>
        ) : (
          <>
            <Bell size={19} />
            Enable Notifications
          </>
        )}
      </button>

      {message && (
        <p
          role="status"
          className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700"
        >
          {message}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <p className="mt-4 text-xs text-slate-500">
        Keep notification permissions enabled in your
        browser and Windows settings. Demo payment alerts
        do not represent real money transfers.
      </p>
    </div>
  );
}
