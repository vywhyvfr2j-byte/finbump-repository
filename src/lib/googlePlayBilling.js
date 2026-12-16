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

export { GooglePlayBilling };