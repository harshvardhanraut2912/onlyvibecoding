import { useCallback, useEffect, useRef, useState } from 'react';
import { ttsApi } from '../services/api.js';

/**
 * Plays spoken announcements one after another.
 *
 * - Never blocks the UI: callers fire `announce(text)` and carry on; fetching and playback
 *   happen in the background, so orders appear instantly and the voice follows a moment later.
 * - On/off choice is remembered per device (localStorage key).
 * - If the server has no SARVAM_API_KEY, `available` becomes false and announcements are skipped.
 */
export function useVoiceAnnouncer(storageKey: string) {
  const [enabled, setEnabledState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(storageKey) !== 'off';
    } catch {
      return true;
    }
  });
  const [available, setAvailable] = useState(true);
  const [speaking, setSpeaking] = useState(false);

  const enabledRef = useRef(enabled);
  const queue = useRef<string[]>([]);
  const busy = useRef(false);
  const audioEl = useRef<HTMLAudioElement | null>(null);
  const failures = useRef(0);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  // Check once whether the server is configured for TTS
  useEffect(() => {
    ttsApi.status().then((r) => setAvailable(r.configured)).catch(() => {});
  }, []);

  const stop = useCallback(() => {
    queue.current = [];
    if (audioEl.current) {
      audioEl.current.pause();
      audioEl.current = null;
    }
    setSpeaking(false);
  }, []);

  const pump = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      while (queue.current.length > 0 && enabledRef.current) {
        const text = queue.current.shift()!;
        try {
          setSpeaking(true);
          const { audio, mime } = await ttsApi.speak(text);
          if (!enabledRef.current) break;
          failures.current = 0;
          await new Promise<void>((resolve) => {
            const el = new Audio(`data:${mime || 'audio/mpeg'};base64,${audio}`);
            audioEl.current = el;
            el.onended = () => resolve();
            el.onerror = () => resolve();
            el.play().catch(() => resolve()); // autoplay blocked until the first tap: skip quietly
          });
        } catch (err: any) {
          if (err?.code === 'TTS_NOT_CONFIGURED') {
            setAvailable(false);
            queue.current = [];
          } else if (++failures.current >= 5) {
            queue.current = []; // service is down: don't pile up stale announcements
          }
        }
      }
    } finally {
      audioEl.current = null;
      busy.current = false;
      setSpeaking(false);
    }
  }, []);

  const announce = useCallback(
    (text: string) => {
      if (!enabledRef.current || !text) return;
      // Drop very stale backlog so the voice never lags far behind the screen
      if (queue.current.length >= 6) queue.current.shift();
      queue.current.push(text);
      void pump();
    },
    [pump]
  );

  const setEnabled = useCallback(
    (on: boolean) => {
      setEnabledState(on);
      enabledRef.current = on;
      try {
        localStorage.setItem(storageKey, on ? 'on' : 'off');
      } catch {
        // storage unavailable: keep in-memory only
      }
      if (!on) stop();
    },
    [storageKey, stop]
  );

  return { enabled, setEnabled, available, speaking, announce };
}
