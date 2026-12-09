"use client";

import React, { useEffect, useRef, useState } from "react";
import { Download, Share, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

const IOS_HINT_STORAGE_KEY = "wishit_ios_install_hint_dismissed";

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function isIosSafariBrowser(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === "MacIntel" &&
      window.navigator.maxTouchPoints > 1);
  const isOtherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return isIos && !isOtherIosBrowser && /Safari/.test(ua);
}

export function PwaManager() {
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [canInstall, setCanInstall] = useState(false);
  const [showIosHint, setShowIosHint] = useState(false);

  useEffect(() => {
    // 1. Register service worker cleanly
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // Ignore registration failures on unsupported/private contexts
        });
    }

    // Never show install prompts inside embedded Phone View iframe or installed standalone mode
    let embedded = false;
    try {
      embedded = window.self !== window.top;
    } catch {
      embedded = true;
    }

    if (embedded || isStandaloneMode()) {
      return;
    }

    // 2. Capture beforeinstallprompt (Chrome / Edge / Android / Desktop PWA)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      deferredPromptRef.current = e as BeforeInstallPromptEvent;
      setCanInstall(true);
      setShowIosHint(false);
    };

    const handleAppInstalled = () => {
      deferredPromptRef.current = null;
      setCanInstall(false);
      setShowIosHint(false);
    };

    const standaloneMedia = window.matchMedia("(display-mode: standalone)");
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) handleAppInstalled();
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    standaloneMedia.addEventListener("change", handleDisplayModeChange);

    // 3. One-time iOS Safari hint (after intro splash clears cleanly)
    let iosTimer: number | undefined;
    try {
      const dismissed = window.localStorage.getItem(IOS_HINT_STORAGE_KEY);
      if (!dismissed && isIosSafariBrowser()) {
        iosTimer = window.setTimeout(() => {
          if (!deferredPromptRef.current && !isStandaloneMode()) {
            setShowIosHint(true);
          }
        }, 2500);
      }
    } catch {
      // ignore storage access issues
    }

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
      standaloneMedia.removeEventListener("change", handleDisplayModeChange);
      if (iosTimer) window.clearTimeout(iosTimer);
    };
  }, []);

  const handleInstallClick = async () => {
    const promptEvent = deferredPromptRef.current;
    if (!promptEvent) return;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === "accepted") {
      deferredPromptRef.current = null;
      setCanInstall(false);
    }
  };

  const dismissIosHint = () => {
    setShowIosHint(false);
    try {
      window.localStorage.setItem(IOS_HINT_STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  };

  if (canInstall) {
    return (
      <div className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 lg:bottom-5 lg:right-5 z-30">
        <button
          type="button"
          onClick={handleInstallClick}
          className="px-3.5 py-2 rounded-full bg-[var(--surface-dark)] text-[var(--accent-lime)] border border-[var(--border-strong)] shadow-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer hover:scale-105 active:scale-95 transition-transform"
        >
          <Download className="w-3.5 h-3.5" />
          Install App
        </button>
      </div>
    );
  }

  if (showIosHint) {
    return (
      <div className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] inset-x-4 sm:inset-x-auto sm:right-5 sm:max-w-xs z-30">
        <div className="rounded-2xl bg-[var(--surface-dark)] text-white border border-white/15 shadow-xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-bold">
          <Share className="w-4 h-4 text-[var(--accent-lime)] shrink-0" />
          <span className="flex-1 leading-snug">
            Tap <strong className="text-[var(--accent-lime)]">Share</strong>,
            then{" "}
            <strong className="text-[var(--accent-lime)]">
              Add to Home Screen
            </strong>
          </span>
          <button
            type="button"
            onClick={dismissIosHint}
            aria-label="Dismiss install hint"
            className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}
