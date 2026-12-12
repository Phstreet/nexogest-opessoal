"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegistration() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return;

    let active = true;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((registration) => {
        if (active) void registration.update().catch(() => undefined);
      })
      .catch(() => {
        // A aplicação continua funcional mesmo quando o navegador não permite PWA.
      });

    return () => {
      active = false;
    };
  }, []);

  return null;
}
