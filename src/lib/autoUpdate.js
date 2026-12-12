// Registers the FinBump service worker so the app shell is cached and works
// offline. It deliberately never reloads the page on its own: the app must not
// refresh itself in the background (store review reads that as a pull-to-refresh
// behaviour). A new version is picked up the next time the user opens the app.
export function registerAutoUpdate() {
  if (!import.meta.env.PROD) return;
  if (!('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // SW registration failure is non-fatal — the app still works online.
    });
  });
}