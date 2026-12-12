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
      <p className="font-display text-lg font-semibold">You don't own a Family Vault yet</p>
      <p className="text-xs text-muted-foreground leading-relaxed">
        A Family Vault covers the people you love at one yearly price: your own seat, the first
        connection at your plan's rate, and a lower rate for each person after that. Everyone you add
        is covered for a year.
      </p>
      <Button asChild className="w-full">
        <Link to="/settings?tab=plan">
          See family plans <ArrowRight size={16} />
        </Link>
      </Button>
    </div>
  );
}