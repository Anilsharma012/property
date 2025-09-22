import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// Dev-only API diagnostics
if (import.meta.env.DEV) {
  import("./utils/api-diagnostics").then(() => {
    console.log("🔧 API diagnostics loaded. Use window.apiDiagnostics to debug API issues.");
  });
}

const container = document.getElementById("root");
if (!container) throw new Error("Root element not found");

const root = createRoot(container);

function bootstrapApp() {
  root.render(<App />);

  // ⛔️ Dev me service worker / FCM register mat karo (blank screen/crash hota hai)
  if (import.meta.env.PROD && "serviceWorker" in navigator) {
    // Push/FCM helpers lazily import (agar tum use kar rahe ho)
    import("./lib/messaging")
      .then(async ({ ensurePushPermissionNonBlocking, getFcmToken, listenForegroundNotifications, subscribeTokenToGeneralTopic }) => {
        try {
          await ensurePushPermissionNonBlocking();
          const token = await getFcmToken();
          if (token) {
            subscribeTokenToGeneralTopic(token);
            listenForegroundNotifications();
          }
        } catch (err) {
          console.warn("FCM init failed:", err);
        }
      })
      .catch(() => {});
    // SW ko bhi sirf prod me register karo
    navigator.serviceWorker.register("/sw.js").catch((e) => {
      console.warn("SW register failed:", e);
    });
  }
}

bootstrapApp();

// ✅ Single HMR block (duplicate nahi)
if (import.meta.hot) {
  import.meta.hot.accept("./App", () => {
    root.render(<App />);
  });
}
