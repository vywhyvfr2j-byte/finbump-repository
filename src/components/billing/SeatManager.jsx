import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-dialog';
import { Link } from 'react-router-dom';
import { Users, UserPlus, Copy, Crown, Loader2, Ticket, ArrowRight } from 'lucide-react';

// The Family Vault owner's seat manager: how full the plan is, who is on it, an
// invitation for a free seat, and the way to remove a member.
//
// Seats are counted from the server-written ledgers — PassCredit rows are the
// seats bought, PassCode rows are the invitations issued, and a code with a
// usedBy has been redeemed by a member. Nothing here trusts the browser.
export default function SeatManager() {
  const [state, setState] = useState(null);
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [newCode, setNewCode] = useState(null);
  const { toast } = useToast();
  const { confirm, confirmDialog } = useConfirm();

  const load = async () => {
    const me = await base44.auth.me();
    const [credits, codes] = await Promise.all([
      base44.entities.PassCredit.filter({ ownerId: me.id }).catch(() => []),
      base44.entities.PassCode.filter({ purchaserId: me.id }).catch(() => []),
    ]);
    const creditRows = credits || [];
    const codeRows = codes || [];
    setState({
      tier: me.plan === 'basic' ? 'Basic' : 'Premium',
      lifetimeTier: me.lifetimeTier || null,
      // Seats bought: one credit per person added at checkout. A credit is
      // consumed the moment an invitation is created from it.
      total: Math.max(creditRows.length, codeRows.length),
      available: creditRows.filter((c) => c.status === 'available').length,
      codes: codeRows,
    });
  };

  useEffect(() => {
    load();
  }, []);

  const addMember = async () => {
    setBusy(true);
    try {
      const res = await base44.functions.invoke('generate-pass-code', {
        passType: 'annual',
        label: label.trim(),
      });
      const data = res?.data || res;
      if (data?.error) {
        toast({ title: 'Could not create the invite', description: data.error, variant: 'destructive' });
        return;
      }
      setNewCode(data.code);
      setLabel('');
      await load();
    } catch (e) {
      toast({
        title: 'Could not create the invite',
        description: e?.response?.data?.error || e?.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setBusy(false);
    }
  };

  const removeMember = async (row) => {
    const who = row.usedByName || row.usedByEmail || 'this member';
    const ok = await confirm({
      title: `Remove ${who}?`,
      description: 'They lose access to your Family Vault right away, and the seat is free to offer to someone else.',
      confirmLabel: 'Remove',
    });
    if (!ok) return;
    setBusy(true);
    try {
      const res = await base44.functions.invoke('revoke-pass', { passCodeId: row.id });
      const data = res?.data || res;
      if (data?.error) {
        toast({ title: 'Could not remove member', description: data.error, variant: 'destructive' });
        return;
      }
      toast({ title: 'Member removed', description: 'That seat is free to share again.' });
      await load();
    } catch (e) {
      toast({
        title: 'Could not remove member',
        description: e?.response?.data?.error || e?.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setBusy(false);
    }
  };

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code);
    toast({ title: 'Copied', description: code });
  };

  // Nothing to manage until the member has Family Vault seats of their own — the
  // "start your own Family Vault" card covers that case.
  if (!state || (state.total === 0 && state.codes.length === 0)) return null;

  const members = state.codes.filter((c) => c.usedBy);
  const invites = state.codes.filter((c) => !c.usedBy);
  const isLifetime = !!state.lifetimeTier;
  const open = Math.max(0, state.total - members.length);

  return (
    <div className="rounded-2xl bg-card border border-border p-4 space-y-4">
      {/* Header */}
      <div className="flex items-start gap-2">
        <Users size={18} className="mt-0.5" />
        <div className="min-w-0">
          <p className="font-display text-base font-semibold">Family Vault</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {state.tier} · you own this plan
          </p>
        </div>
        {isLifetime && (
          <span className="ml-auto flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-medium">
            <Crown size={12} /> Lifetime
          </span>
        )}
      </div>

      {/* Remaining capacity — the clearest thing on the card */}
      <div className="rounded-xl border border-border p-3 space-y-2">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-display text-2xl font-semibold leading-none tabular-nums">
              {open} <span className="text-sm font-medium text-muted-foreground">open</span>
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">
              {members.length} of {state.total || 0} seats filled
            </p>
          </div>
          <p className="text-[11px] text-muted-foreground text-right max-w-[130px] leading-snug">
            {open > 0
              ? `${open} open ${open === 1 ? 'seat' : 'seats'} waiting for an invite.`
              : 'Every seat is invited — you can add more any time.'}
          </p>
        </div>
        {state.total > 0 && (
          <div className="flex gap-1" aria-hidden="true">
            {Array.from({ length: state.total }).map((_, i) => (
              <span
                key={i}
                className={`h-1.5 flex-1 rounded-full ${
                  i < members.length
                    ? 'bg-primary'
                    : i < members.length + invites.length
                      ? 'bg-accent/60'
                      : 'bg-muted'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Add a member */}
      {state.available > 0 ? (
        <div className="space-y-2">
          <p className="text-sm font-medium">Add a member</p>
          <div className="flex gap-2">
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Who is this for? (optional)"
              className="flex-1"
            />
            <Button onClick={addMember} disabled={busy} className="shrink-0">
              {busy ? <Loader2 size={16} className="" /> : <><UserPlus size={16} /> Invite</>}
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground leading-snug">
            Creates a pass code for one of your {state.available} free {state.available === 1 ? 'seat' : 'seats'}.
            They redeem it in Settings → Plan → Redeem a pass.
          </p>
        </div>
      ) : (
        <p className="text-[11px] text-muted-foreground rounded-lg bg-secondary/40 px-3 py-2 leading-snug">
          {state.total === 0
            ? 'You have no Family Vault seats yet. Add people to your plan to invite them here.'
            : 'Every seat is in use. Remove a member to free one up, or add more people to your plan.'}
        </p>
      )}

      {newCode && (
        <div className="rounded-xl bg-accent/10 border border-accent/30 p-3 space-y-2">
          <p className="text-xs font-medium">Share this code with them:</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 font-display text-lg font-semibold tracking-wider">{newCode}</code>
            <Button size="icon" variant="ghost" onClick={() => copyCode(newCode)} aria-label="Copy code">
              <Copy size={16} />
            </Button>
          </div>
        </div>
      )}

      {/* Members */}
      {members.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-sm font-medium">Members</p>
          {members.map((m) => (
            <div key={m.id} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">
                  {m.usedByName || m.usedByEmail || 'Member'}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {m.usedByEmail && m.usedByName ? `${m.usedByEmail} · ` : ''}
                  {m.tier === 'basic' ? 'Basic' : 'Premium'}
                  {m.usedAt ? ` · joined ${new Date(m.usedAt).toLocaleDateString()}` : ''}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeMember(m)}
                disabled={busy}
                className="shrink-0 text-destructive hover:text-destructive"
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Invitations not yet redeemed */}
      {invites.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-sm font-medium">Waiting to join</p>
          {invites.map((i) => (
            <div key={i.id} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2">
              <Ticket size={14} className="shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <code className="text-sm font-medium tracking-wide">{i.code}</code>
                {i.label && <span className="text-xs text-muted-foreground ml-2">· {i.label}</span>}
              </div>
              <Button size="icon" variant="ghost" onClick={() => copyCode(i.code)} aria-label="Copy code">
                <Copy size={15} />
              </Button>
            </div>
          ))}
        </div>
      )}

      {members.length === 0 && invites.length === 0 && (
        <p className="text-[11px] text-muted-foreground leading-snug">
          No one has joined your Family Vault yet.
        </p>
      )}

      {/* The full picture — status, rates and adding people — lives on its own
          screen, so this card stays a summary. */}
      <Link
        to="/family"
        className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-sm font-medium"
      >
        Open the family dashboard <ArrowRight size={16} />
      </Link>

      {confirmDialog}
    </div>
  );
}