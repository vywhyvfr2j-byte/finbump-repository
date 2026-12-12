// The payoff for checking something off. A completed act is the moment the
// habit is built, so it gets an immediate, physical-feeling response: a short
// haptic tap where the device supports it. The visual part is the
// `.ks-check-pop` animation, which the global reduce-motion rule already
// disables for anyone who asked for less movement.
import { isNativeApp } from '@/lib/nativeApp';

export function pulseCheck() {
  // Only the store app answers a tick with a tap: the website stays silent.
  if (!isNativeApp()) return;
  try {
    navigator.vibrate?.(8);
  } catch {
    // No haptics on this device — the tick still shows.
  }
}