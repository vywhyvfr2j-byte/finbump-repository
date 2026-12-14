import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Users, ArrowRight } from 'lucide-react';

// Shown to someone who does not own a Family Vault yet: what it is, and the way
// to start one from the plan screen.
export default function NoFamilyPlan() {
  return (
    <div className="rounded-2xl bg-card border border-border p-5 space-y-3 text-center">
      <Users size={26} className="mx-auto text-primary" />
      <p className="font-display text-lg font-semibold">You don't have a Family Plan yet</p>
      <p className="text-xs text-muted-foreground leading-relaxed">
        A Family Plan pays one family member's first year of FinBump — $12.99 on Premium, $7.99 on
        Basic. Each member you add pays that same flat rate, and after their first year they renew at
        the standard annual price on their own subscription.
      </p>
      <Button asChild className="w-full">
        <Link to="/settings?tab=plan">
          See family plans <ArrowRight size={16} />
        </Link>
      </Button>
    </div>
  );
}