import { isAndroidStoreApp } from '@/lib/nativeApp';

// FinBump Android access-only policy.
//
// Applies to both Google Play and directly installed APKs.
//
// Android users may access existing paid memberships,
// but cannot initiate purchases inside the Android app.
//
// Website Base44 Payments and Apple purchases remain unchanged.
//
// To restore Android purchasing in the future, review this
// centralized policy and its usage throughout the application.

export function isAndroidAccessOnly() {
  return isAndroidStoreApp();
}

export function canInitiatePurchase() {
  return !isAndroidAccessOnly();
}