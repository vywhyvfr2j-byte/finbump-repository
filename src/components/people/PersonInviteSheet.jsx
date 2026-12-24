import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Loader2, MessageSquare, Copy, Link2, Users, Mail, Share2, Download } from 'lucide-react';
import { downloadInviteCard } from '@/lib/inviteCard';
import { isAndroidAccessOnly } from '@/lib/purchasePolicy';
const firstNameOf = (name) => (name || '').trim().split(/\s+/)[0] || 'there';

// "Invite Mom" — a personal text from the member, with one of their family
// seats already attached. The link opens the app with the seat code filled in,
// so the invited person never types a code: they sign up and their Premium is
// already covered. Reuses a seat already created for this person instead of
// spending a second one.
export default function PersonInviteSheet({ person, open, onOpenChange }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [credits, setCredits] = useState(0);
  const [existingCode, setExistingCode] = useState('');
  const [seatCode, setSeatCode] = useState('');

  const displayName = person?.preferredName || person?.name || 'them';
  const first = firstNameOf(displayName);
  const senderFirst = firstNameOf(user?.nickname || user?.full_name);

  useEffect(() => {
    if (!open || !person) return;
    let cancelled = false;
    setLoading(true);
    setSeatCode('');
    Promise.all([
      base44.entities.PassCredit.filter({ ownerId: user?.id, passType: 'annual', status: 'available' }).catch(() => []),
      base44.entities.PassCode.list('-created_date', 50).catch(() => []),
    ])
      .then(([creditRows, codeRows]) => {
        if (cancelled) return;
        setCredits((creditRows || []).length);
        const wanted = (person.name || '').trim().toLowerCase();
        const match = (codeRows || []).find(
          (c) => !c.usedBy && !c.revokedAt && (c.label || '').trim().toLowerCase() === wanted,
        );
        setExistingCode(match?.code || '');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, person?.id, user?.id]);

  const code = seatCode || existingCode;
  // The code always rides the link itself, and the sender's first name rides
  // with it so the join page can say who the seat is from.
  const seatLink = (seat) =>
    `${window.location.origin}/join?code=${encodeURIComponent(seat)}&from=${encodeURIComponent(senderFirst)}`;
  const link = code ? seatLink(code) : `${window.location.origin}/welcome`;

  const message = code
    ? `Hi ${first} — it's ${senderFirst}. I've covered your FinBump Premium so we can keep each other's important dates close. Tap to join: ${link}`
    : `Hi ${first} — it's ${senderFirst}. I use FinBump to remember the people who matter: birthdays, check-ins, little notes. Join me: ${link}`;

  const createSeat = async () => {
    setBusy(true);
    try {
      const res = await base44.functions.invoke('generate-pass-code', {
        passType: 'annual',
        label: person.name || '',
      });
      const data = res?.data || res;
      if (data?.error) {
        toast({ title: 'Could not create the seat', description: data.error, variant: 'destructive' });
        return '';
      }
      setSeatCode(data.code);
      setCredits((c) => Math.max(0, c - 1));
      return data.code;
    } catch (e) {
      toast({
        title: 'Could not create the seat',
        description: e?.response?.data?.error || e?.message || 'Please try again.',
        variant: 'destructive',
      });
      return '';
    } finally {
      setBusy(false);
    }
  };

  // Creates the seat only when there is one to spend and none exists yet.
  const inviteCode = async () => {
    if (code) return code;
    if (credits <= 0) return '';
    return createSeat();
  };

  // One invitation text, shared by every way of sending it, so the wording can
  // never drift between the text, the email, the share sheet and the copy.
  const buildText = (finalCode) =>
    finalCode
      ? `Hi ${first} — it's ${senderFirst}. I've covered your FinBump Premium so we can keep each other's important dates close. Tap to join: ${seatLink(finalCode)}`
      : message;

  const sendText = async () => {
    const text = buildText(await inviteCode());
    window.location.href = `sms:?&body=${encodeURIComponent(text)}`;
  };

  const sendEmail = async () => {
    const text = buildText(await inviteCode());
    const subject = `${senderFirst} saved you a place on FinBump`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  };

  // The device's own share sheet, so the invitation can go through whichever
  // app the member already talks to this person in.
  const shareInvite = async () => {
    const text = buildText(await inviteCode());
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Join me on FinBump', text });
      } catch {
        // Closing the share sheet is not an error.
      }
      return;
    }
    await navigator.clipboard.writeText(text);
    toast({ title: 'Invitation copied' });
  };

  const copyInvite = async () => {
    await navigator.clipboard.writeText(buildText(await inviteCode()));
    toast({ title: 'Invitation copied' });
  };

  // A picture of the invitation, for a group chat or a message thread.
  const saveCard = async () => {
    const finalCode = await inviteCode();
    await downloadInviteCard({
      code: finalCode || code,
      link: finalCode ? seatLink(finalCode) : link,
      senderName: user?.nickname || user?.full_name,
      personName: displayName,
    });
    toast({ title: 'Invite card saved' });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl max-h-[85dvh] overflow-y-auto">
        <SheetHeader className="text-left">
          <SheetTitle className="font-display">Invite {first}</SheetTitle>
          <SheetDescription>
            A short text in your own voice works better than any ad. They join with the seat already
            attached, and their Premium is on you.
          </SheetDescription>
        </SheetHeader>

        {loading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 size={20} className=" text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-3 mt-3 pb-4">
            <div className="rounded-2xl border border-border bg-secondary/30 p-3.5">
              <p className="text-sm leading-relaxed text-foreground">{message}</p>
            </div>

            {code ? (
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Users size={13} className="shrink-0" />
                Seat {code} is reserved for {first} — their Premium is covered.
              </p>
            ) : credits > 0 ? (
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Users size={13} className="shrink-0" />
                This uses one of your {credits} family {credits === 1 ? 'seat' : 'seats'}.
              </p>
            ) : (
              <div className="rounded-2xl border border-accent/40 bg-accent/10 p-3.5 space-y-2">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  You have no family seat to share yet. A Family Plan pays a family member's first
                  year — add six members and your own membership becomes lifetime.
                </p>
                {!isAndroidAccessOnly() && (
                <Button
                  variant="outline"
                  className="w-full h-11 rounded-xl"
                  onClick={() => {
                    onOpenChange(false);
                    navigate('/paywall?payNow=1');
                  }}
                >
                  See Family Plan pricing
                </Button>
                )}
              </div>
            )}

            <Button onClick={sendText} disabled={busy} className="w-full h-12 rounded-xl">
              {busy ? <Loader2 size={16} className="" /> : <MessageSquare size={16} />}
              {code || credits > 0 ? 'Text the invitation' : 'Text a plain invite'}
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={sendEmail} disabled={busy} variant="outline" className="h-11 rounded-xl gap-1.5 text-xs">
                <Mail size={15} /> Email it
              </Button>
              <Button onClick={shareInvite} disabled={busy} variant="outline" className="h-11 rounded-xl gap-1.5 text-xs">
                <Share2 size={15} /> Share…
              </Button>
              <Button onClick={copyInvite} disabled={busy} variant="outline" className="h-11 rounded-xl gap-1.5 text-xs">
                <Copy size={15} /> Copy message
              </Button>
              <Button
                onClick={async () => {
                  await navigator.clipboard.writeText(link);
                  toast({ title: 'Link copied' });
                }}
                variant="outline"
                className="h-11 rounded-xl gap-1.5 text-xs"
              >
                <Link2 size={15} /> Copy link
              </Button>
            </div>

            <Button
              onClick={saveCard}
              disabled={busy}
              variant="secondary"
              className="w-full h-11 rounded-xl gap-1.5 text-xs"
            >
              <Download size={15} /> Save invite card as an image
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}