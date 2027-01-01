import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Ticket } from 'lucide-react';

// The invited person's way in from the front door. A code typed here is handed
// to the join page, which walks them through signing in and turns the seat on
// by itself — so nobody has to find the right screen or retype anything later.
export default function InviteCodeEntry() {
  const [code, setCode] = useState('');
  const navigate = useNavigate();
  const value = code.trim().toUpperCase();

  const go = (event) => {
    event?.preventDefault?.();
    if (!value) return;
    navigate(`/join?code=${encodeURIComponent(value)}`);
  };

  return (
    <section id="invite" className="mx-auto w-full max-w-[1100px] scroll-mt-4 px-5 py-6">
      <form
        onSubmit={go}
        className="rounded-2xl border border-border bg-card p-4 sm:flex sm:items-center sm:gap-4"
      >
        <div className="flex items-start gap-2 sm:flex-1">
          <Ticket size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-display text-base font-semibold">Have an invite code?</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Someone already covered your membership. Enter the code and we'll walk you through
              the rest — no card, nothing to pay.
            </p>
          </div>
        </div>
        <div className="mt-3 flex gap-2 sm:mt-0">
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="KS-XXXXXX"
            autoCapitalize="characters"
            autoComplete="off"
            aria-label="Invite code"
            className="flex-1 uppercase tracking-widest sm:w-40"
          />
          <Button type="submit" disabled={!value} className="shrink-0">
            Continue
          </Button>
        </div>
      </form>
    </section>
  );
}