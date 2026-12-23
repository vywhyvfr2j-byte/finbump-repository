import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import CancelSubscriptionButton from '@/components/settings/CancelSubscriptionButton';
import FamilyPassManager from '@/components/settings/FamilyPassManager';
import FamilyPlanBuilder from '@/components/billing/FamilyPlanBuilder';
import SeatManager from '@/components/billing/SeatManager';
import TrialStatusCard from '@/components/billing/TrialStatusCard';
import { activeTrialPurchase } from '@/lib/trialPlans';
import { paymentAsksPaused } from '@/lib/paymentPause';
import NoAdsNote from '@/components/NoAdsNote';
import { openCheckoutUrl } from '@/lib/openCheckoutUrl';
import { isIosStoreApp } from '@/lib/nativeApp';
import { isAndroidAccessOnly } from '@/lib/purchasePolicy';
import { Crown, Sparkles, Check } from 'lucide-react';
import { useI18n } from '@/lib/i18n/I18nContext';

const BASIC_FEATURES = [
  'Unlimited people, pets & groups',
  'Acts of support with reminders',
  'Calendar, special dates & countdowns',
  'Personal notes & appreciation journal',
  'Prayer & care check-in reminders',
  'Standard cards (curated templates)',
  'Progress charts',
  'Partner pairing & sync',
];

const PREMIUM_FEATURES = [
  'Gift tracker with budgets & buy links',
  'AI gift finder with buy links',
  'AI message & card writer',
  '__AI_CHAT__',
  'AI card art generation',
  'Vacation planner with AI itinerary',
  'Family Plan sharing',
];

const TIER_PLANS = {
  basic: [
    { id: 'keepsake-basic-yearly', label: 'Annual', price: '$9.99', period: '/yr', isLifetime: false },
    { id: 'keepsake-basic-lifetime', label: 'Lifetime', price: '$29.99', period: '', isLifetime: true },
  ],
  premium: [
    { id: 'keepsake-premium-yearly', label: 'Annual', price: '$19.99', period: '/yr', isLifetime: false },
    { id: 'keepsake-premium-lifetime', label: 'Lifetime', price: '$59.99', period: '', isLifetime: true },
  ],
};

const LIFETIME_LABELS = {
  'lifetime-basic': 'Lifetime Basic',
  'lifetime-premium-individual': 'Lifetime Premium',
  'lifetime-essential': 'Lifetime Essential',
  'lifetime-plus': 'Lifetime Plus',
  'lifetime-premium': 'Lifetime Premium Family',
};

function TierCard({ tier, features, isPremium, selectedCycle, onSelectCycle, onSubscribe, loading }) {
  const plans = TIER_PLANS[tier];
  const selectedPlan = plans.find((p) => p.label === selectedCycle) || plans[1];
  const accent = isPremium ? 'accent' : 'primary';
  const Icon = isPremium ? Crown : Sparkles;

  return (
    <div className={`rounded-2xl border p-4 space-y-3 ${isPremium ? 'border-accent/40 bg-gradient-to-br from-accent/5 to-primary/5' : 'border-border bg-card'}`}>
      <div className="flex items-center gap-2">
        <div className={`flex items-center justify-center w-8 h-8 rounded-full ${isPremium ? 'bg-accent/15 text-accent' : 'bg-primary/10 text-primary'}`}>
          <Icon size={16} />
        </div>
        <div>
          <p className="font-display text-base font-semibold">{isPremium ? 'Premium' : 'Basic'}</p>
          <p className="text-xs text-muted-foreground">
            {isPremium ? 'AI-powered relationship care' : 'Core relationship tracking'}
          </p>
        </div>
      </div>

      <div className="flex gap-1.5">
        {plans.map((p) => (
          <button
            key={p.id}
            onClick={() => onSelectCycle(p.label)}
            className={`flex-1 rounded-lg border px-2 py-2 text-center  ${
              selectedCycle === p.label
                ? isPremium
                  ? 'border-accent bg-accent/10 ring-1 ring-accent'
                  : 'border-primary bg-primary/10 ring-1 ring-primary'
                : 'border-border hover:bg-secondary/50'
            }`}
          >
            <p className="text-[11px] font-medium leading-none">{p.label}</p>
            <p className="font-display text-sm font-semibold mt-1 leading-none">
              {p.price}
            </p>
            {p.save && (
              <p className={`text-[9px] font-semibold mt-1 ${isPremium ? 'text-accent' : 'text-primary'}`}>
                {p.save}
              </p>
            )}
          </button>
        ))}
      </div>

      <ul className="space-y-1.5">
        {features.map((f, i) => (
          <li key={i} className="flex items-start gap-1.5">
            <Check size={13} className={`mt-0.5 shrink-0 ${isPremium ? 'text-accent' : 'text-primary'}`} />
            <span className="text-[11px] text-muted-foreground leading-snug">{f}</span>
          </li>
        ))}
      </ul>

      <NoAdsNote />

      <Button
        onClick={() => onSubscribe(selectedPlan.id, selectedPlan.isLifetime)}
        disabled={loading}
        className={`w-full h-10 rounded-xl ${isPremium ? '' : ''}`}
        variant={isPremium ? 'default' : 'outline'}
      >
        {loading ? 'Starting checkout…' : selectedPlan.isLifetime
          ? `Get ${isPremium ? 'Premium' : 'Basic'} Lifetime`
          : `Start 7-day free trial`}
      </Button>
    </div>
  );
}

export default function SubscribePremium() {
  const androidAccessOnly = isAndroidAccessOnly();
  const { t } = useI18n();
  const [plan, setPlan] = useState(null);
  const [lifetimeTier, setLifetimeTier] = useState(null);
  const [passCredits, setPassCredits] = useState({ annual: 0, monthly: 0 });
  const [basicCycle, setBasicCycle] = useState('Annual');
  const [premiumCycle, setPremiumCycle] = useState('Annual');
  const [loadingTier, setLoadingTier] = useState(null);
  const [canceling, setCanceling] = useState(false);
  const [trial, setTrial] = useState(null);
  const [pendingRequest, setPendingRequest] = useState(null);
  const { toast } = useToast();

  const fetchStatus = async () => {
    try {
      const user = await base44.auth.me();
      setPlan(user.plan || 'free');
      setLifetimeTier(user.lifetimeTier || null);
      setPassCredits({
        annual: user?.passCreditsAnnual || 0,
        monthly: user?.passCreditsMonthly || 0,
      });
      try {
        const requests = await base44.entities.CancelRequest.filter({
          userId: user.id,
          status: 'pending',
        });
        setPendingRequest(requests?.[0] || null);
      } catch {
        setPendingRequest(null);
      }
      // A running 7-day trial gets its own card (day count, charge date, pay
      // early, cancel for free) instead of the paid subscriber panel.
      try {
        const purchases = await base44.entities.Base44Purchase.filter({ appUserId: user.id });
        setTrial(activeTrialPurchase(purchases));
      } catch {
        setTrial(null);
      }
    } catch {
      setPlan('free');
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  // `people` is only sent for a family plan: how many additional people the buyer
  // added. The price itself is computed server-side from that count.
  const subscribe = async (productId, isLifetime = false, people = 0) => {
        // Android is access-only. Do not initiate purchases.
    if (androidAccessOnly) {
      return;
    }
    // The store build buys through Apple (App Review 3.1.1), never a web checkout.
    if (isIosStoreApp()) {
      setLoadingTier(productId);
      try {
        const { purchaseOnAppStore } = await import('@/lib/iapPurchase');
        const result = await purchaseOnAppStore(productId);
        if (!result?.cancelled) window.location.href = '/';
      } catch (err) {
        toast({ title: 'Purchase failed', description: err?.message, variant: 'destructive' });
      } finally {
        setLoadingTier(null);
      }
      return;
    }
    setLoadingTier(productId);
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
    } catch (err) {
      // Surfaces the server's reason, e.g. a free trial that was already used.
      const reason = err?.response?.data?.message || err?.response?.data?.error;
      toast({ title: 'Checkout failed', description: reason || undefined, variant: 'destructive' });
    } finally {
      setLoadingTier(null);
    }
  };

  const cancel = async () => {
    setCanceling(true);
    try {
      const res = await base44.functions.invoke('cancel-subscription', {});
      const data = res?.data || res;
      if (data?.error) {
        toast({ title: 'Could not cancel', description: data.error, variant: 'destructive' });
        return;
      }
      toast({
        title: 'Cancellation request submitted',
        description: data?.isTrial
          ? 'Your membership will end when your free trial expires — no charge, no refund needed.'
          : `Your membership will end on ${new Date(data?.effectiveDate).toLocaleDateString()}. No refund is issued for unused time.`,
      });
      fetchStatus();
    } catch (e) {
      const msg = e?.response?.data?.error || e?.message || 'Could not cancel.';
      toast({ title: 'Could not cancel', description: msg, variant: 'destructive' });
    } finally {
      setCanceling(false);
    }
  };

  if (pendingRequest) {
    return (
      <div className="rounded-2xl bg-card border border-border p-4 space-y-2">
        <p className="font-display text-base font-semibold">Cancellation pending</p>
        <p className="text-xs text-muted-foreground">
          Your cancellation request is awaiting admin review. You'll keep your current access until
          it's processed.
        </p>
      </div>
    );
  }

  const isPremiumTier = plan === 'premium' || (!!lifetimeTier && lifetimeTier !== 'lifetime-basic');
  const isBasicTier = plan === 'basic' || lifetimeTier === 'lifetime-basic';
  const isLifetime = !!lifetimeTier;
  const lifetimeLabel = lifetimeTier ? LIFETIME_LABELS[lifetimeTier] : null;

  // ---- Already Premium subscriber ----
  if (isPremiumTier) {
    return (
      <div className="space-y-4">
        {/* On the 7-day trial: progress, the day the card is charged, pay early,
            or cancel for free. After the trial this is the paid subscriber card. */}
        {trial ? (
          <TrialStatusCard purchase={trial} onChanged={fetchStatus} />
        ) : (
        <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
          <div className="flex items-center gap-2">
            {isLifetime ? <Crown size={18} className="text-accent" /> : <Sparkles size={18} className="text-primary" />}
            <div>
              <p className="font-display text-base font-semibold">
                {isLifetime ? lifetimeLabel || 'Lifetime Premium' : t('app.premium')}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isLifetime
                  ? "You're on a lifetime pass — thank you! No renewals, ever."
                  : "You're on Premium — thank you! Renews automatically."}
              </p>
            </div>
          </div>
        </div>
        )}

        <SeatManager />

        {!androidAccessOnly && !isLifetime && !paymentAsksPaused() && (
          <div className="rounded-2xl bg-gradient-to-br from-accent/10 to-primary/5 border border-accent/30 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Crown size={18} className="text-accent" />
              <div>
                <p className="font-display text-base font-semibold">Upgrade to a Lifetime Pass</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Pay once, never renew. Choose a lifetime pass below.
                </p>
              </div>
            </div>
            <Button
              onClick={() => subscribe('keepsake-premium-lifetime', true)}
              disabled={loadingTier !== null}
              className="w-full h-11 rounded-xl"
            >
              {loadingTier !== null ? 'Starting checkout…' : 'Premium Lifetime for you — $59.99'}
            </Button>
          </div>
        )}

        <FamilyPassManager
          user={{ passCreditsAnnual: passCredits.annual, passCreditsMonthly: passCredits.monthly }}
          canHost
          seatsManaged
          tier="premium"
          onCheckout={subscribe}
          loading={loadingTier !== null}
          onPlanChanged={fetchStatus}
        />

        {!isLifetime && (
          <CancelSubscriptionButton
            onCancel={cancel}
            canceling={canceling}
            keepLabel="Keep Premium"
            description="You keep access until the end of the period you have already paid for. FinBump does not issue prorated refunds, so no money is returned for unused time. Cancellation is processed after admin approval."
          />
        )}
      </div>
    );
  }

  // ---- Already Basic subscriber ----
  if (isBasicTier) {
    return (
      <div className="space-y-4">
        {trial ? (
          <TrialStatusCard purchase={trial} onChanged={fetchStatus} />
        ) : (
        <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-primary" />
            <div>
              <p className="font-display text-base font-semibold">
                {isLifetime ? lifetimeLabel || 'Lifetime Basic' : t('app.basic')}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isLifetime
                  ? "You're on Basic Lifetime — thank you! No renewals, ever."
                  : "You're on Basic — thank you! Renews automatically."}
              </p>
            </div>
          </div>
        </div>
        )}

        <SeatManager />

        {/* Upgrade to Premium — hidden while payment asks are paused */}
        {!androidAccessOnly && !paymentAsksPaused() && (
        <div className="rounded-2xl bg-gradient-to-br from-accent/10 to-primary/5 border border-accent/30 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Crown size={18} className="text-accent" />
            <div>
              <p className="font-display text-base font-semibold">Upgrade to Premium</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Unlock AI-powered features — gift finder, message writer, chat assistant, and more.
              </p>
            </div>
          </div>
          <div className="flex gap-1.5">
            {TIER_PLANS.premium.map((p) => (
              <button
                key={p.id}
                onClick={() => setPremiumCycle(p.label)}
                className={`flex-1 rounded-lg border px-2 py-2 text-center  ${
                  premiumCycle === p.label
                    ? 'border-accent bg-accent/10 ring-1 ring-accent'
                    : 'border-border hover:bg-secondary/50'
                }`}
              >
                <p className="text-[11px] font-medium leading-none">{p.label}</p>
                <p className="font-display text-sm font-semibold mt-1 leading-none">{p.price}</p>
                {p.save && <p className="text-[9px] font-semibold mt-1 text-accent">{p.save}</p>}
              </button>
            ))}
          </div>
          <ul className="space-y-1.5">
            {PREMIUM_FEATURES.map((rawF, i) => {
              const f = rawF === '__AI_CHAT__' ? t('app.askChat') : rawF;
              return (
              <li key={i} className="flex items-start gap-1.5">
                <Check size={13} className="mt-0.5 shrink-0 text-accent" />
                <span className="text-[11px] text-muted-foreground leading-snug">{f}</span>
              </li>
              );
            })}
          </ul>
          <Button
            onClick={() => {
              const p = TIER_PLANS.premium.find((x) => x.label === premiumCycle) || TIER_PLANS.premium[1];
              subscribe(p.id, p.isLifetime);
            }}
            disabled={loadingTier !== null}
            className="w-full h-11 rounded-xl"
          >
            {loadingTier !== null ? 'Starting checkout…' : 'Upgrade to Premium'}
          </Button>
        </div>
        )}

        <FamilyPassManager
          user={{ passCreditsAnnual: passCredits.annual, passCreditsMonthly: passCredits.monthly }}
          canHost
          seatsManaged
          tier="basic"
          onCheckout={subscribe}
          loading={loadingTier !== null}
          onPlanChanged={fetchStatus}
        />

        {!isLifetime && (
          <CancelSubscriptionButton
            onCancel={cancel}
            canceling={canceling}
            keepLabel="Keep Basic"
            description="You keep access until the end of the period you have already paid for. FinBump does not issue prorated refunds, so no money is returned for unused time. Cancellation is processed after admin approval."
          />
        )}
      </div>
    );
  }

  // ---- Payment asks paused: no plan or upgrade offer is shown ----
  if (paymentAsksPaused()) {
    if (trial) return <TrialStatusCard purchase={trial} onChanged={fetchStatus} />;
    return (
      <div className="rounded-2xl bg-card border border-border p-4 space-y-2">
        <p className="font-display text-base font-semibold">Plans are taking a short break</p>
        <p className="text-xs text-muted-foreground">
          Everything you already have keeps working. Plans open again on December 20, 2026.
        </p>
      </div>
    );
  }
  // Android access-only: existing memberships work,
  // but new purchases are unavailable inside the Android app.
  if (androidAccessOnly) {
    return (
      <div className="rounded-2xl bg-card border border-border p-4 space-y-2">
        <p className="font-display text-base font-semibold">
          Membership required
        </p>
        <p className="text-sm text-muted-foreground">
          A qualifying membership is required to access paid FinBump features.
          Existing members can sign in to use their membership.
        </p>
      </div>
    );
  }
  // ---- Free user: show tier selection ----

  return (
    <div className="space-y-4">
      <div>
        <p className="font-display text-base font-semibold mb-1">Choose your plan</p>
        <p className="text-xs text-muted-foreground">
          A 1-week free trial on annual plans. A card is required to start — you are not charged during the trial, and canceling at least 24 hours before it ends is free.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <TierCard
          tier="basic"
          features={BASIC_FEATURES}
          isPremium={false}
          selectedCycle={basicCycle}
          onSelectCycle={setBasicCycle}
          onSubscribe={subscribe}
          loading={loadingTier !== null}
        />
        <TierCard
          tier="premium"
          features={PREMIUM_FEATURES}
          isPremium={true}
          selectedCycle={premiumCycle}
          onSelectCycle={setPremiumCycle}
          onSubscribe={subscribe}
          loading={loadingTier !== null}
        />
      </div>

      <FamilyPlanBuilder
        onCheckout={(productId, lifetime, people) => subscribe(productId, lifetime, people)}
        loading={loadingTier !== null}
      />

      <FamilyPassManager user={{ passCreditsAnnual: passCredits.annual, passCreditsMonthly: passCredits.monthly }} onPlanChanged={fetchStatus} />
    </div>
  );
}