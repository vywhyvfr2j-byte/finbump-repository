import { Capacitor } from '@capacitor/core';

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

// True only inside the native iOS build. Apple requires digital plans to be sold
// through in-app purchase there (App Review 3.1.1), so no web checkout may open
// from the iOS app at all — and the app never points an iOS member at the web to
// buy, which Apple treats as steering.
export function isIosStoreApp() {
  if (!isNativeApp()) return false;
  try {
    const ua = navigator.userAgent || '';
    return /iPhone|iPad|iPod/i.test(ua) || window.base44App?.platform === 'ios';
  } catch {
    return false;
  }
}
export function isAndroidStoreApp() {
  if (typeof window === 'undefined') return false;

  try {
    return Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}
