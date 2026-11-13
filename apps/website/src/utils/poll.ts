/**
 * Safe polling: never overlaps requests (a slow response used to pile up new ones and
 * starve the server's tiny connection pool) and pauses while the tab is hidden.
 */
export function startPolling(fn: () => Promise<unknown> | void, intervalMs: number): () => void {
  let running = false;
  const tick = async () => {
    if (running || (typeof document !== 'undefined' && document.hidden)) return;
    running = true;
    try {
      await fn();
    } catch {
      /* individual loaders handle their own errors */
    } finally {
      running = false;
    }
  };
  const id = setInterval(tick, intervalMs);
  const onVisible = () => {
    if (!document.hidden) tick();
  };
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    clearInterval(id);
    document.removeEventListener('visibilitychange', onVisible);
  };
}
