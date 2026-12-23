import { base44 } from '@/api/base44Client';
import { appStoreProductId } from '@/lib/appStoreProducts';
import { canInitiatePurchase } from '@/lib/purchasePolicy';
// The native build owns the StoreKit purchase; this side only asks for it and
// hands the result to the server. Nothing here trusts the store's answer —
// access is granted only by verify-app-store-purchase, after Apple confirms the
// transaction.
function storeApi() {
  const bridge = typeof window !== 'undefined' ? window.base44NativeBridge : null;
  if (!bridge) return null;
  const api = bridge.iap || bridge.purchases || null;
  return api && typeof api.purchase === 'function' ? api : null;
}

export function appStorePurchaseReady() {
  return !!storeApi();
}

export async function purchaseOnAppStore(productId) {
  if (!canInitiatePurchase()) {
    throw new Error('Purchases are disabled in the Android access-only app.');
  }

  const storeProductId = appStoreProductId(productId);
  if (!storeProductId) throw new Error('That plan is not available in the app.');

  const api = storeApi();
  if (!api) throw new Error('Purchases are not available in this build yet.');

  const result = (await api.purchase(storeProductId)) || {};
  if (result.cancelled === true || result.status === 'cancelled') return { cancelled: true };

  const signedTransaction =
    result.transactionJws || result.jws || result.signedTransaction || null;
  const transactionId = result.transactionId || result.id || null;
  if (!signedTransaction && !transactionId) {
    throw new Error('The App Store did not return a purchase to verify.');
  }

  const res = await base44.functions.invoke('verify-app-store-purchase', {
    ...(signedTransaction ? { signedTransaction } : {}),
    ...(transactionId ? { transactionId: String(transactionId) } : {}),
  });
  return res?.data || {};
}

// Apple requires a way to bring back a purchase made on another device. Every
// transaction the store hands back is verified the same way a fresh purchase is,
// so a restore can never grant access on its own.
export async function restoreAppStorePurchases() {
  const api = storeApi();
  if (!api || typeof api.restore !== 'function') {
    throw new Error('Restore is not available in this build yet.');
  }
  const restored = (await api.restore()) || [];
  const list = Array.isArray(restored) ? restored : restored.transactions || [];
  let granted = 0;
  for (const tx of list) {
    const signedTransaction =
      tx?.transactionJws || tx?.jws || tx?.signedTransaction || null;
    const transactionId = tx?.transactionId || tx?.id || null;
    if (!signedTransaction && !transactionId) continue;
    try {
      const res = await base44.functions.invoke('verify-app-store-purchase', {
        ...(signedTransaction ? { signedTransaction } : {}),
        ...(transactionId ? { transactionId: String(transactionId) } : {}),
      });
      if (res?.data?.success) granted += 1;
    } catch {
      // One unusable receipt must not stop the rest from being checked.
    }
  }
  return granted;
}