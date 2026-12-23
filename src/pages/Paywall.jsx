import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/AuthContext';
import { startCheckout } from '@/lib/checkout';
import StorePurchaseTerms from '@/components/billing/StorePurchaseTerms';
import { openCheckoutUrl } from '@/lib/openCheckoutUrl';
import { isIosStoreApp } from '@/lib/nativeApp';
import { isAndroidAccessOnly } from '@/lib/purchasePolicy';
import { Button } from '@/components/ui/button';
import FamilyPlanBuilder from '@/components/billing/FamilyPlanBuilder';
import { FAMILY_PLANS_AVAILABLE, LIFETIME_PEOPLE_THRESHOLD } from '@/lib/familyPlans';
import { activeTrialPurchase } from '@/lib/trialPlans';
import BrandLogo from '@/components/BrandLogo';
import NoAdsNote from '@/components/NoAdsNote';
import PlanOptionList from '@/components/billing/PlanOptionList';
import {
  Crown, Gift, ShoppingBag, MessageSquare, MessageCircle, Image, Plane, Users, X, Heart, CalendarRange,
} from 'lucide-react';

const PREMIUM_FEATURES = [
  { icon: Gift, label: 'AI Gift Finder' },
  { icon: ShoppingBag, label: 'Gift Tracker & Budgets' },
  { icon: MessageSquare, label: 'AI Message Writer' },
  { icon: MessageCircle, label: 'AI Chat Assistant' },
  { icon: Image, label: 'AI Card Art' },
  { icon: Plane, label: 'Vacation Planner' },
  { icon: Heart, label: 'Remembrance' },
  { icon: CalendarRange, label: 'Year in Moments' },
  { icon: Users, label: 'Family Plan sharing' },
];

// Two ways in, never a hidden toggle: every plan carries its own "Pay now"
// button, and only a member who has not started (or already used) a trial also
// sees "Free 7 days". During a trial the page is pay-only, so the same trial is
// never offered twice.
export default function Paywall() {
  const androidAccessOnly = isAndroidAccessOnly();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(null);
  const [trialState, setTrialState] = useState({ checked: false, running: false, used: false });
  // The Family Vault builder opens inline, under the card that leads the plans.
  const [showFamily, setShowFamily] = useState(false);

  const forcePay = new URLSearchParams(window.location.search).get('payNow') === '1';
  const trialEnded = !!user?.passExpiresAt && new Date(user.passExpiresAt).getTime() < Date.now();
  const payOnly = forcePay || trialState.running || trialState.used;
  const dismissKey = user?.passExpiresAt ? `ks_paywall_dismissed_${user.passExpiresAt}` : 'ks_paywall_dismissed';

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    base44.entities.Base44Purchase.filter({ appUserId: user.id })
      .then((rows) => {
        if (cancelled) return;
        const paid = (rows || []).filter((p) => p.status === 'paid');
        const expiryRunning =
          !!user.passExpiresAt && new Date(user.passExpiresAt).getTime() > Date.now() && !user.lifetimeTier;
        setTrialState({
          checked: true,
          running: !!activeTrialPurchase(paid) || expiryRunning,
          // `trialIncluded` survives the trial converting to a paid plan (only the
          // end date is cleared), so a member who used a trial and later cancelled
          // is still recognized as having used it — no second free week.
          used: paid.some((p) => p.trialIncluded === true || !!p.trialEndDate),
        });
      })
      .catch(() => {
        if (!cancelled) setTrialState({ checked: true, running: false, used: false });
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // A member who already pays should never land here — but a running trial is
  // exactly who this page is for now, so it is never bounced away. Admins (the
  // account reviewing the plans) always see the page.
  useEffect(() => {
    if (!user || !trialState.checked) return;
    if (user.role === 'admin') return;
    const paying = !!user.lifetimeTier || (user.plan && user.plan !== 'free');
    if (paying && !trialState.running) navigate('/', { replace: true });
  }, [user, trialState]);

  const start = async (productId, payNow) => {
    setLoading(`${productId}:${payNow ? 'pay' : 'trial'}`);
    try {
      await startCheckout(productId, { payNow });
    } catch (error) {
      toast({
        title: 'Could not start checkout',
        description:
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message ||
          'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(null);
    }
  };

  // A family checkout carries the number of people added as `seats`; the server
  // prices it from that count, never from anything the browser sends as an amount.
  const startFamily = async (productId, people) => {
        // Android is access-only. Family purchases cannot start here.
    if (androidAccessOnly) {
      return;
    }
    if (isIosStoreApp()) {
      toast({ title: "Purchases aren't available in the app yet" });
      return;
    }
    setLoading(`${productId}:family`);
    try {
      const res = await base44.functions.invoke('create-checkout', {
        productId,
        isUpgrade: false,
        ...(people ? { seats: people } : {}),
      });
      const redirectUrl = res?.redirectUrl || res?.data?.redirectUrl;
      if (redirectUrl) {
        openCheckoutUrl(redirectUrl);
        return;
      }
      toast({ title: 'Could not start checkout', variant: 'destructive' });
    } catch (error) {
      toast({
        title: 'Could not start checkout',
        description:
          error?.response?.data?.message || error?.response?.data?.error || error?.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(null);
    }
  };

  const dismiss = () => {
    try {
      window.localStorage.setItem(dismissKey, '1');
    } catch {
      /* private mode */
    }
    navigate('/');
  };

  const headline = trialState.running
    ? 'Pay now, keep everything'
    : trialEnded
      ? 'Your free trial has ended'
      : 'Choose your plan';
  const subline = trialState.running
    ? 'Your trial is free until day 8. Pick a plan to pay today instead — it starts right away and the trial is stopped, so you are never charged twice.'
    : trialEnded
      ? 'Keep every moment close. Pick a plan to turn everything back on.'
      : 'Start with 7 free days, or pay now and it is yours today. A card is required either way.';
  // Android access-only: no purchase initiation or external checkout links.
  if (androidAccessOnly) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center px-6">
        <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 space-y-4 text-center">
          <BrandLogo size={56} />
          <h1 className="font-display text-2xl font-semibold">
            Membership required
          </h1>
          <p className="text-sm text-muted-foreground">
            A qualifying membership is required to access paid FinBump features.
            Existing members can sign in to use their membership.
          </p>
          <Button variant="outline" onClick={() => navigate('/')}>
            Return to FinBump
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="bg-background pt-[calc(14px+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between px-4 pb-3">
          <div className="flex items-center gap-2">
            <BrandLogo size={26} />
            <span className="font-display text-base font-semibold">FinBump</span>
          </div>
          <button
            onClick={dismiss}
            className="flex items-center justify-center w-11 h-11 rounded-full hover:bg-secondary/60 "
            aria-label="Maybe later"
          >
            <X size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pb-16 space-y-5">
        <section className="text-center pt-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-accent/15 text-accent mb-3">
            <Crown size={28} />
          </div>
          <h1 className="font-display text-2xl font-semibold leading-tight">{headline}</h1>
          <p className="text-sm text-muted-foreground mt-2 px-1">{subline}</p>
        </section>

        <section className="space-y-2">
          {/* Family Plan leads the plans: it pays a family member's first year,
              and adding six earns the buyer lifetime membership at their tier. */}
          <div className="rounded-2xl border-2 border-accent/40 bg-gradient-to-br from-accent/10 to-primary/5 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Users size={20} className="text-accent shrink-0" />
              <p className="font-display text-base font-semibold leading-tight">
                Family Plan — give a year to the people you love
              </p>
            </div>
            <p className="text-xs text-muted-foreground leading-snug">
              $12.99 pays one family member's first year of Premium ($7.99 on Basic). After that
              year they renew at $19.99/year ($9.99 on Basic) on their own subscription. Add{' '}
              {LIFETIME_PEOPLE_THRESHOLD} members and your own membership becomes lifetime.
            </p>
            {FAMILY_PLANS_AVAILABLE ? (
              <>
                <Button
                  variant={showFamily ? 'outline' : 'default'}
                  className="w-full h-11 rounded-xl"
                  onClick={() => setShowFamily((v) => !v)}
                >
                  {showFamily ? 'Hide the family builder' : 'Build your Family Plan'}
                </Button>
                {showFamily && (
                  <FamilyPlanBuilder
                    mode="both"
                    onCheckout={(productId, lifetime, people) => startFamily(productId, people)}
                    loading={loading !== null}
                  />
                )}
              </>
            ) : (
              <p className="text-[11px] font-medium rounded-lg bg-card border border-border px-2.5 py-2">
                Family Plans open in FinBump 1.1.
              </p>
            )}
          </div>
          <PlanOptionList payOnly={payOnly} loading={loading} onStart={start} />
          <NoAdsNote />
        </section>

        <section className="rounded-2xl border border-border bg-card p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            Premium includes
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {PREMIUM_FEATURES.map((feature) => (
              <div key={feature.label} className="flex items-center gap-1.5">
                <feature.icon size={13} className="shrink-0 text-accent" />
                <span className="text-[11px] text-muted-foreground leading-snug">{feature.label}</span>
              </div>
            ))}
          </div>
        </section>

        <StorePurchaseTerms />

        <button
          onClick={dismiss}
          className="block w-full text-center text-sm text-muted-foreground hover:text-foreground  py-1"
        >
          Maybe later
        </button>

        <p className="text-center text-[11px] text-muted-foreground">
          Subscriptions renew automatically. Cancel anytime from Settings — you keep access to the end of the period you paid for, and no refund is issued for unused time.
        </p>
      </main>
    </div>
  );
}