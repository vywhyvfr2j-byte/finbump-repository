import { registerPlugin } from '@capacitor/core';

const GooglePlayBilling = registerPlugin('GooglePlayBilling');

export async function googlePlayBillingStatus() {
  try {
    return await GooglePlayBilling.status();
  } catch (error) {
    return {
      available: false,
      connected: false,
      responseCode: -1,
      debugMessage: error?.message || 'Google Play Billing is unavailable.',
    };
  }
}

export async function queryGooglePlayProducts(products) {
  if (!Array.isArray(products) || products.length === 0) {
    throw new Error('No Google Play products requested.');
  }

  return await GooglePlayBilling.queryProducts({ products });
}


export { GooglePlayBilling };