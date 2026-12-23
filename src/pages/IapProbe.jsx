import React, { useMemo, useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { isNativeApp, isAndroidStoreApp } from '@/lib/nativeApp';
import {
  googlePlayBillingStatus,
  queryGooglePlayProducts,
} from '@/lib/googlePlayBilling';

import TopNav from '@/components/TopNav';
import BridgeInventory from '@/components/iap/BridgeInventory';
import ProbeLog from '@/components/iap/ProbeLog';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { PROBE_PRODUCTS, describeBridge, describeObject, errorInfo } from '@/lib/iapProbe';
import { Loader2, ShoppingBag } from 'lucide-react';

// Admin-only probe for the store purchase bridge. The bridge's contract is not
// documented, so this screen reports what it finds and logs each purchase
// untouched. It only does anything inside the iOS store build.
export default function IapProbe() {
  const { user } = useAuth();
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
    const [googleStatus, setGoogleStatus] = useState(null);
  const [googleProducts, setGoogleProducts] = useState(null);
  const [withToken, setWithToken] = useState(true);
  const [token] = useState(() => {
    try {
      return crypto.randomUUID();
    } catch {
      return `probe-${Date.now()}`;
    }
  });

  const bridge = typeof window !== 'undefined' ? window.base44NativeBridge : undefined;
  const iap = bridge?.iap;
  const native = isNativeApp();
  const bridgeLines = useMemo(() => describeBridge(bridge), [bridge]);
  const iapLines = useMemo(() => describeObject(iap), [iap]);

  const add = (entry) => setLog((l) => [{ at: new Date().toLocaleTimeString(), ...entry }, ...l]);
    const checkGoogleBilling = async () => {
    setBusy(true);
    try {
      const result = await googlePlayBillingStatus();
      setGoogleStatus(result);
      add({ label: 'Google Play Billing Status', result });
    } catch (error) {
      add({
        label: 'Google Play Billing Status',
        error: errorInfo(error),
      });
    } finally {
      setBusy(false);
    }
  };
  const checkGoogleProducts = async () => {
    if (!isAndroidStoreApp()) return;

    const products = [
      { id: 'finbump.basic.annual', type: 'subs' },
      { id: 'finbump.premium.annual', type: 'subs' },
      { id: 'finbump.basic.lifetime', type: 'inapp' },
      { id: 'finbump.premium.lifetime', type: 'inapp' },
      { id: 'finbump.pass.basic', type: 'inapp' },
      { id: 'finbump.pass.premium', type: 'inapp' },
    ];

    setBusy(true);
    setGoogleProducts(null);

    try {
      const result = await queryGooglePlayProducts(products);
      setGoogleProducts(result);
      add({
        label: 'Google Play Product Query',
        result,
      });
    } catch (error) {
      add({
        label: 'Google Play Product Query',
        error: errorInfo(error),
      });
        } finally {
      setBusy(false);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-[100dvh] pb-24">
        <TopNav title="IAP Probe" subtitle="Store bridge" back />
        <p className="max-w-2xl mx-auto px-4 text-sm text-muted-foreground">Admins only.</p>
      </div>
    );
  }

  const purchase = async (productId, label) => {
     if (isAndroidStoreApp()) {
      add({ label, error: 'Purchases are disabled in the Android access-only app.' });
      return;
    }
    if (!iap?.purchase) {
      add({ label, error: 'iap.purchase is not on the bridge in this build.' });
      return;
    }
    const payload = { productId };
    if (withToken) payload.appAccountToken = token;

    setBusy(true);
    add({ label, called: 'iap.purchase(payload)', payload });

    let call;
    try {
      call = iap.purchase(payload);
    } catch (err) {
      // A synchronous throw means nothing reached the App Store, so it is safe
      // to try the other argument shape once: a bare product id.
      add({ label, attempt: 'object argument', error: errorInfo(err) });
      try {
        call = withToken
          ? iap.purchase(productId, { appAccountToken: token })
          : iap.purchase(productId);
      } catch (err2) {
        add({ label, attempt: 'string argument', error: errorInfo(err2) });
        setBusy(false);
        return;
      }
    }

    try {
      const result = await call;
      add({ label, ok: true, result });
    } catch (err) {
      add({ label, error: errorInfo(err) });
    }
    setBusy(false);
  };

  return (
    <div className="min-h-[100dvh] pb-24">
      <TopNav title="IAP Probe" subtitle="Store bridge" back />

      <div className="max-w-2xl mx-auto px-4 pt-2 space-y-3">
        <BridgeInventory
          native={native}
          hasBridge={!!bridge}
          hasIap={!!iap}
          bridgeLines={bridgeLines}
          iapLines={iapLines}
        />

        <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
          <div className="flex items-center gap-2">
            <ShoppingBag size={16} className="text-primary" />
            <p className="text-sm font-semibold">Sandbox purchases</p>
          </div>
          <p className="text-xs text-muted-foreground">
            Sign in with the sandbox tester in the App Store before running these. Each button runs one
            real sandbox purchase and logs exactly what comes back.
          </p>

          <div className="flex items-center justify-between gap-3 py-1">
            <div>
              <p className="text-sm font-medium">Send appAccountToken</p>
              <p className="text-xs text-muted-foreground">
                Passed with the purchase. Check whether it comes back in the result.
              </p>
            </div>
            <Switch checked={withToken} onCheckedChange={setWithToken} />
          </div>

          <div className="rounded-xl bg-muted/40 p-3">
            <p className="text-[11px] text-muted-foreground">Token used</p>
            <p className="text-xs break-all font-medium">{token}</p>
          </div>

          <div className="grid gap-2">
            <Button
              onClick={() => purchase(PROBE_PRODUCTS.subscription, 'Premium Annual (subscription)')}
              disabled={busy}
              className="w-full h-11 rounded-xl"
            >
              {busy ? <Loader2 size={15} /> : <ShoppingBag size={15} />}
              Buy Premium Annual
            </Button>
            <Button
              variant="outline"
              onClick={() => purchase(PROBE_PRODUCTS.consumable, 'Family Plan (consumable)')}
              disabled={busy}
              className="w-full h-11 rounded-xl"
            >
              {busy ? <Loader2 size={15} /> : <ShoppingBag size={15} />}
              Buy Family Plan
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Products: {PROBE_PRODUCTS.subscription} · {PROBE_PRODUCTS.consumable}
          </p>
        </div>
<p>Android detected: {String(isAndroidStoreApp())}</p>

                {isAndroidStoreApp() && (
          <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
            <p className="text-sm font-semibold">
              Google Play Billing Diagnostics
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={checkGoogleBilling}
              disabled={busy}
              className="w-full h-11 rounded-xl"
            >
              Check Google Play Billing Connection
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={checkGoogleProducts}
              disabled={busy}
              className="w-full h-11 rounded-xl"
            >
              Query All Six Google Play Products
            </Button>
            {googleStatus && (
              <pre className="text-xs whitespace-pre-wrap break-all bg-muted/40 rounded-xl p-3">
                {JSON.stringify(googleStatus, null, 2)}
              </pre>
            )}
                     {googleProducts && (
              <pre className="text-xs whitespace-pre-wrap break-all bg-muted/40 rounded-xl p-3">
                {JSON.stringify(googleProducts, null, 2)}
              </pre>
            )}
          </div>
              )}
      <ProbeLog log={log} />
      </div>
    </div>
  );
}