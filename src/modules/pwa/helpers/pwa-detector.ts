import type { PwaInstallStatus } from "../types";

const DISMISSED_KEY = "finanzas_pwa_dismissed";

export function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

export function isIosSafariBrowser(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIosDevice =
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
  if (!isIosDevice) return false;
  const isOtherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return !isOtherIosBrowser && /Safari/.test(ua);
}

export function detectBasePwaStatus(): PwaInstallStatus {
  if (typeof window === "undefined") return "checking";
  if (isStandaloneMode()) return "installed";
  if (isIosSafariBrowser()) return "ios-safari";
  const ua = window.navigator.userAgent;
  const isFirefoxDesktop = /Firefox\//.test(ua) && !/Android/.test(ua);
  if (isFirefoxDesktop) return "unsupported";
  return "manual-browser";
}

export function readPwaDismissed(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(DISMISSED_KEY) === "true";
  } catch {
    return false;
  }
}

export function persistPwaDismissed(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DISMISSED_KEY, "true");
    window.dispatchEvent(new Event("finanzas:pwa-dismissed"));
  } catch {
    /* ignore storage failures */
  }
}

export async function registerAppServiceWorker(): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    const existing = await navigator.serviceWorker.getRegistration("/sw.js");
    if (!existing) {
      await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    }
  } catch {
    /* ignore in insecure non-HTTPS LAN contexts */
  }
}

export function subscribeDisplayMode(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", callback);
  window.addEventListener("appinstalled", callback);
  return () => {
    mq.removeEventListener("change", callback);
    window.removeEventListener("appinstalled", callback);
  };
}

export function subscribeDismissed(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener("finanzas:pwa-dismissed", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("finanzas:pwa-dismissed", callback);
  };
}
