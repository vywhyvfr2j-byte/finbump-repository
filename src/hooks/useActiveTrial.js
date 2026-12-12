import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { activeTrialPurchase } from '@/lib/trialPlans';

// The 7-day free trial currently running on this account, read from the
// purchase ledger (only trial products carry a trialEndDate). One fetch per
// session per user, shared by every caller, so the AI limit meters can tell a
// trial member's allowance apart from a paid member's without each of them
// querying the ledger.
let cache = { userId: null, promise: null };

export function useActiveTrial() {
  const { user } = useAuth();
  const [trial, setTrial] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setTrial(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    if (cache.userId !== user.id) {
      cache = {
        userId: user.id,
        promise: base44.entities.Base44Purchase.filter({
          appUserId: user.id,
          status: 'paid',
        })
          .then((rows) => activeTrialPurchase(rows))
          .catch(() => null),
      };
    }
    setLoading(true);
    cache.promise.then((p) => {
      if (cancelled) return;
      setTrial(p);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  return { trial, isTrial: !!trial, loading };
}