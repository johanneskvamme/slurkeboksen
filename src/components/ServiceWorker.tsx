"use client";

import { useEffect } from "react";

export default function ServiceWorker() {
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      process.env.NODE_ENV !== "development"
    ) {
      const registerServiceWorker = async () => {
        try {
          const registration = await navigator.serviceWorker.register(
            "/sw.js",
            {
              scope: "/",
            },
          );
          console.log(
            "Service Worker registration successful with scope:",
            registration.scope,
          );

          // Check if there's an update available
          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            console.log("Service Worker update found!");

            newWorker?.addEventListener("statechange", () => {
              console.log("Service Worker state changed:", newWorker.state);
            });
          });
        } catch (error) {
          console.error("Service Worker registration failed:", error);
        }
      };

      // Register immediately
      registerServiceWorker();
    } else {
      console.log("Service Worker is not supported");
    }
  }, []);

  return null;
}
