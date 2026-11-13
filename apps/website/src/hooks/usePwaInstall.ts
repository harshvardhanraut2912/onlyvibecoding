import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Makes the page installable as an app ("Add to Home Screen") and exposes an install button state.
 * The manifest is attached only while a page using this hook is open, so only the waiter panel is installable.
 * The installed app simply opens our website at the waiter dashboard.
 */
export function usePwaInstall() {
  const deferred = useRef<any>(null);
  const [canInstall, setCanInstall] = useState(false);

  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as any).standalone === true);
  const isIos = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'manifest';
    link.href = '/manifest.webmanifest';
    document.head.appendChild(link);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      deferred.current = e;
      setCanInstall(true);
    };
    const onInstalled = () => {
      deferred.current = null;
      setCanInstall(false);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      link.remove();
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (deferred.current) {
      deferred.current.prompt();
      await deferred.current.userChoice.catch(() => {});
      deferred.current = null;
      setCanInstall(false);
    } else if (isIos) {
      alert('To install: tap the Share button in Safari, then choose "Add to Home Screen".');
    }
  }, [isIos]);

  // Show the button on Android/desktop Chrome once installable, and on iPhone/iPad (manual steps). Hide once installed.
  const showInstall = !isStandalone && (canInstall || isIos);

  return { showInstall, install };
}
