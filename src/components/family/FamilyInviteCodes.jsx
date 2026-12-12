import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import FamilyMemberRow from '@/components/family/FamilyMemberRow';
import { inviteLink, inviteText } from '@/lib/familyDashboard';
import { Ticket, Loader2, Share2, Copy, Link2, ArrowRight, Plus } from 'lucide-react';

// The invite desk for the Family Vault: generate one unique code per free seat,
// then watch the codes that are still waiting to be claimed. A code is the seat
// itself — it stops being listed the moment someone joins with it.
export default function FamilyInviteCodes({
  available,
  totalSeats,
  invites = [],
  ownerName,
  tierLabel,
  onCreated,
}) {
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [newCode, setNewCode] = useState(null);
  const { toast } = useToast();

  const generate = async () => {
    setBusy(true);
    try {
      const res = await base44.functions.invoke('generate-pass-code', {
        passType: 'annual',
        label: label.trim(),
      });
      const data = res?.data || res;
      if (data?.error) {
        toast({ title: 'Could not create the code', description: data.error, variant: 'destructive' });
        return;
      }
      setNewCode(data.code);
      setLabel('');
      window.base44NativeBridge?.haptics?.notification('success');
      await onCreated?.();
    } catch (e) {
      toast({
        title: 'Could not create the code',
        description: e?.response?.data?.error || e?.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setBusy(false);
    }
  };

  const share = async (code) => {
    const text = inviteText(code, ownerName);
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Join me on FinBump', text });
      } catch {
        // Closing the share sheet is not an error.
      }
      return;
    }
    await navigator.clipboard?.writeText(text);
    toast({ title: 'Invitation copied' });
  };

  const copyLink = async (code) => {
    await navigator.clipboard?.writeText(inviteLink(code, ownerName));
    toast({ title: 'Link copied' });
  };

  const copyCode = async (code) => {
    await navigator.clipboard?.writeText(code);
    toast({ title: 'Copied', description: code });
  };

  return (
    <section className="rounded-2xl bg-card border border-border p-4 space-y-3">
      <div className="flex items-start gap-2">
        <Ticket size={18} className="mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-base font-semibold">Invite codes</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {totalSeats === 0
              ? 'Your family plan has no seats yet.'
              : available > 0
              ? `${available} of ${totalSeats} ${totalSeats === 1 ? 'seat' : 'seats'} free to share.`
              : `All ${totalSeats} ${totalSeats === 1 ? 'seat is' : 'seats are'} in use.`}
          </p>
        </div>
      </div>

      {available > 0 ? (
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Who is this code for? (optional)"
              className="flex-1"
              aria-label="Who this invite code is for"
            />
            <Button onClick={generate} disabled={busy} className="shrink-0 gap-1.5">
              {busy ? <Loader2 size={16} /> : <Plus size={16} />}
              Generate
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground leading-snug">
            Each code is unique, works once, and covers one person for a year of {tierLabel}. It is
            part of the plan you pay for — nothing extra is charged.
          </p>
        </div>
      ) : (
        <div className="rounded-xl bg-muted/60 p-3 space-y-2">
          <p className="text-xs text-muted-foreground leading-relaxed">
            {totalSeats === 0
              ? 'Add people to your plan and each one gets a seat you can invite with.'
              : 'Remove a member to free a seat, or add more seats to your plan.'}
          </p>
          <Button asChild size="sm" variant="outline" className="w-full">
            <Link to="/settings?tab=plan">
              Add more seats <ArrowRight size={16} />
            </Link>
          </Button>
        </div>
      )}

      {newCode && (
        <div className="rounded-xl bg-accent/10 border border-accent/30 p-3 space-y-2">
          <p className="text-xs font-medium">Your new code — send it to them:</p>
          <code className="block font-display text-lg font-semibold tracking-wider">{newCode}</code>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => share(newCode)} className="flex-1 gap-1.5">
              <Share2 size={14} /> Send invite
            </Button>
            <Button size="sm" variant="outline" onClick={() => copyLink(newCode)} className="flex-1 gap-1.5">
              <Link2 size={14} /> Copy link
            </Button>
          </div>
          <button
            onClick={() => copyCode(newCode)}
            className="flex items-center gap-1.5 text-[11px] font-medium text-primary min-h-[2.75rem]"
          >
            <Copy size={12} /> Copy the code on its own
          </button>
        </div>
      )}

      <div className="space-y-2 pt-1">
        <p className="text-sm font-medium">
          Waiting to join{invites.length > 0 ? ` (${invites.length})` : ''}
        </p>

        {invites.length === 0 ? (
          <p className="text-[11px] text-muted-foreground leading-snug">
            No codes are waiting right now. Generate one above and send it to the person you want on
            your plan.
          </p>
        ) : (
          invites.map((invite) => (
            <FamilyMemberRow
              key={invite.id}
              name={invite.label || 'Invitation'}
              email={invite.code}
              statusLabel="Pending"
              tone="invited"
              rate={invite.rate}
              meta={invite.created ? `created ${invite.created}` : ''}
            >
              <Button size="sm" onClick={() => share(invite.code)} className="flex-1">
                Send invite
              </Button>
              <Button size="sm" variant="outline" onClick={() => copyCode(invite.code)} className="flex-1">
                Copy code
              </Button>
            </FamilyMemberRow>
          ))
        )}
      </div>
    </section>
  );
}