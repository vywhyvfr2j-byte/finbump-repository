// Store-app detection.
//
// The app ships two ways from one codebase: as a website (desktop and phone
// browsers) and inside the native iOS/Android WebView. A handful of behaviours
// only make sense in the store app — pull-to-refresh, a non-selectable tab bar,
// contained overscroll — so every one of them is gated on this.
//
// Never gate on screen width: that would also change the mobile website, which
// must stay exactly as it is.
export function isNativeApp() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.base44App) return true;
    if (window.__base44NativePreview) return true;
    if (new URLSearchParams(window.location.search).get('base44_native') === '1') return true;
  } catch {
    // A restricted WebView can throw while parsing the URL; treat it as web.
  }
  return false;
}