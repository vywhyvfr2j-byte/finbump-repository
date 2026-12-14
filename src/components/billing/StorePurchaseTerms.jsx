import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { isNativeApp } from '@/lib/nativeApp';
import { appStorePurchaseReady, restoreAppStorePurchases } from '@/lib/iapPurchase';

// App Review 3.1.2: a store build has to state the subscription terms, link the
// legal pages, and offer a way to restore a purchase made on another device.
// Rendered only in the store app, where Apple's purchase sheet is the only way
// to pay.
export default function StorePurchaseTerms() {
  const { toast } = useToast();
  const [restoring, setRestoring] = useState(false);

  if (!isNativeApp() || !appStorePurchaseReady()) return null;

  const restore = async () => {
    setRestoring(true);
    try {
      const granted = await restoreAppStorePurchases();
      if (granted) {
        window.location.href = '/';
        return;
      }
      toast({
        title: 'Nothing to restore',
        description: 'No purchase was found for this Apple ID.',
      });
    } catch (err) {
      toast({ title: 'Restore failed', description: err?.message, variant: 'destructive' });
    } finally {
      setRestoring(false);
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-3 space-y-2">
      <p className="text-[11px] text-muted-foreground leading-snug">
        Basic and Premium are one-year subscriptions at $9.99 and $19.99, renewed automatically
        unless cancelled at least 24 hours before the year ends. Payment is charged to your Apple ID
        at confirmation. Lifetime passes are a one-time purchase and never renew. Manage or cancel
        in your Apple ID settings.
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
        <Link to="/terms" className="underline text-muted-foreground">
          Terms of Use
        </Link>
        <Link to="/privacy" className="underline text-muted-foreground">
          Privacy Policy
        </Link>
        <button
          onClick={restore}
          disabled={restoring}
          className="underline text-muted-foreground ml-auto disabled:opacity-60"
        >
          {restoring ? 'Restoring…' : 'Restore Purchases'}
        </button>
      </div>
    </section>
  );
}