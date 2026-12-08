"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import {
  detectBasePwaStatus,
  persistPwaDismissed,
  readPwaDismissed,
  registerAppServiceWorker,
  subscribeDismissed,
  subscribeDisplayMode,
} from "../helpers/pwa-detector";
import type {
  BeforeInstallPromptEvent,
  PwaInstallContextValue,
  PwaInstallStatus,
  PwaPromptOutcome,
} from "../types";

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null);

export function PwaInstallProvider({ children }: { children: React.ReactNode }) {
  const baseStatus = useSyncExternalStore<PwaInstallStatus>(
    subscribeDisplayMode,
    detectBasePwaStatus,
    () => "checking"
  );
  const isDismissed = useSyncExternalStore(subscribeDismissed, readPwaDismissed, () => true);

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [justInstalled, setJustInstalled] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    void registerAppServiceWorker();

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setDeferredPrompt(null);
      setJustInstalled(true);
      persistPwaDismissed();
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<PwaPromptOutcome> => {
    if (!deferredPrompt) return "unavailable";
    setIsInstalling(true);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setJustInstalled(true);
        setDeferredPrompt(null);
        persistPwaDismissed();
      }
      return choice.outcome;
    } catch {
      return "unavailable";
    } finally {
      setIsInstalling(false);
    }
  }, [deferredPrompt]);

  const dismissCard = useCallback(() => {
    persistPwaDismissed();
  }, []);

  const status: PwaInstallStatus =
    justInstalled || baseStatus === "installed"
      ? "installed"
      : deferredPrompt
        ? "promptable"
        : baseStatus;

  return (
    <PwaInstallContext.Provider
      value={{ status, isDismissed, isInstalling, promptInstall, dismissCard }}
    >
      {children}
    </PwaInstallContext.Provider>
  );
}

export function usePwaInstall(): PwaInstallContextValue | null {
  return useContext(PwaInstallContext);
}
