import { useCallback, useEffect, useMemo, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export interface PlatformInstallState {
  isIOS: boolean;
  isAndroid: boolean;
  isMobileWeb: boolean;
  isStandalone: boolean;
  canPromptInstall: boolean;
  appStoreUrl: string | null;
  triggerInstall: () => Promise<"prompted" | "ios-guide" | "manual-guide">;
}

export function usePlatformInstall(): PlatformInstallState {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  const env = useMemo(() => {
    const ua = navigator.userAgent || "";
    const isIOS =
      /iPad|iPhone|iPod/i.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const win = window as Window & {
      Capacitor?: { isNativePlatform?: () => boolean };
      __TAURI_INTERNALS__?: unknown;
    };
    const isNativeApp = Boolean(win.Capacitor?.isNativePlatform?.() || win.__TAURI_INTERNALS__);
    const nav = navigator as Navigator & { standalone?: boolean };
    const isStandalone =
      Boolean(nav.standalone) ||
      window.matchMedia?.("(display-mode: standalone)").matches ||
      isNativeApp;

    const appStoreUrl =
      (import.meta.env.VITE_IOS_APP_STORE_URL as string | undefined)?.trim() || null;

    return {
      isIOS,
      isAndroid,
      isStandalone,
      isMobileWeb: (isIOS || isAndroid) && !isStandalone,
      appStoreUrl,
    };
  }, []);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
      return "prompted" as const;
    }
    return env.isIOS ? ("ios-guide" as const) : ("manual-guide" as const);
  }, [deferredPrompt, env.isIOS]);

  return {
    isIOS: env.isIOS,
    isAndroid: env.isAndroid,
    isMobileWeb: env.isMobileWeb && !isInstalled,
    isStandalone: env.isStandalone || isInstalled,
    canPromptInstall: Boolean(deferredPrompt),
    appStoreUrl: env.appStoreUrl,
    triggerInstall,
  };
}
