import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Gift, ArrowRight } from 'lucide-react';

// What the buyer does the moment their Family Plan is paid for: one code per
// seat, sent to each person, claimed with a single tap. Shown right after
// checkout and again above the invite desk, so the seats never sit unused
// because nobody explained them.
export default function FamilyNextSteps({ available = 0, tierLabel = 'Premium', linkTo = false }) {
  if (!available) return null;

  const steps = [
    {
      title: 'Create one code per person',
      body: `Each paid seat makes one code. Open your invites and generate one for every family member you added.`,
    },
    {
      title: 'Send each code to its person',
      body: 'Tap Send invite to share it by text or email, or Copy link and paste it into any message. Each code works once.',
    },
    {
      title: 'They tap, sign in, and they are in',
      body: `The link opens FinBump with their seat attached — a year of ${tierLabel}, nothing charged to them. You keep your own membership.`,
    },
  ];

  return (
    <section className="rounded-2xl bg-card border border-border p-4 space-y-3 text-left">
      <div className="flex items-start gap-2">
        <Gift size={18} className="mt-0.5 shrink-0" />
        <div className="min-w-0">
          <p className="font-display text-base font-semibold">What happens next</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {available} {available === 1 ? 'seat is' : 'seats are'} paid for and waiting for
            {available === 1 ? ' its person' : ' their people'}.
          </p>
        </div>
      </div>

      <ol className="space-y-2.5">
        {steps.map((step, i) => (
          <li key={step.title} className="flex items-start gap-2">
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-[11px] font-semibold shrink-0 mt-0.5">
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium leading-snug">{step.title}</p>
              <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>

      {linkTo && (
        <Button asChild className="w-full h-11 rounded-xl">
          <Link to="/family">
            Send my family invites <ArrowRight size={16} />
          </Link>
        </Button>
      )}
    </section>
  );
}