// The App Store product ids for the four individual plans, keyed by the same
// product id the web checkout uses. These MUST match the ids created in App
// Store Connect — a mismatch fails at the store, not in the app.
// These are the ids that already exist in App Store Connect and can never be
// changed — they do not carry the bundle id as a prefix.
export const APP_STORE_PRODUCTS = {
  'keepsake-basic-yearly': 'finbump.basic.annual',
  'keepsake-basic-lifetime': 'finbump.basic.lifetime',
  'keepsake-premium-yearly': 'finbump.premium.annual',
  'keepsake-premium-lifetime': 'finbump.premium.lifetime',
};

export const appStoreProductId = (productId) => APP_STORE_PRODUCTS[productId] || null;