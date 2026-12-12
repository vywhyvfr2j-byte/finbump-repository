import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';

// The name and email are held by the sign-in account and cannot be rewritten
// from inside the app, so this sends the request to support — who can make the
// change — and shows the exact wording for confirmation first.
export default function ChangeRequestDialog({ open, onOpenChange, field, current }) {
  const [value, setValue] = useState('');
  const [stage, setStage] = useState('edit'); // edit → review
  const [sending, setSending] = useState(false);

  const isEmail = field === 'email';
  const label = isEmail ? 'Email address' : 'Name on your account';
  const trimmed = value.trim();

  useEffect(() => {
    if (!open) {
      setValue('');
      setStage('edit');
    }
  }, [open]);

  const send = async () => {
    setSending(true);
    try {
      const message = [
        'Account detail change request',
        `Field: ${label}`,
        `Current: ${current || '—'}`,
        `Requested: ${trimmed}`,
      ].join('\n');
      await base44.functions.invoke('send-contact-message', { message });
      toast({
        title: 'Request sent',
        description: "We'll reply to your email before anything changes.",
        duration: 6000,
      });
      onOpenChange(false);
    } catch (err) {
      toast({
        title: err?.response?.data?.error || "Couldn't send the request. Please try again.",
        variant: 'destructive',
        duration: 5000,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{stage === 'review' ? 'Send this request?' : `Change your ${isEmail ? 'email' : 'name'}`}</DialogTitle>
          <DialogDescription>
            {isEmail
              ? 'Your email is how you sign in, so it is changed for you by support. Tell us the address you want and we will confirm it with you first.'
              : 'Your account name is tied to how you sign in, so it is changed for you by support. Tell us the name you want and we will confirm it with you first.'}
          </DialogDescription>
        </DialogHeader>

        {stage === 'edit' ? (
          <div className="space-y-2">
            <label htmlFor="change-request-value" className="block text-xs font-medium text-muted-foreground">
              {isEmail ? 'New email address' : 'New name'}
            </label>
            <Input
              id="change-request-value"
              type={isEmail ? 'email' : 'text'}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={isEmail ? 'you@example.com' : 'Your full name'}
              autoComplete={isEmail ? 'email' : 'name'}
              className="h-11"
            />
            <p className="text-xs text-muted-foreground">Currently: {current || '—'}</p>
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-secondary/40 p-3 space-y-2 text-sm">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <div>
              <p className="text-xs text-muted-foreground">Now</p>
              <p className="break-words">{current || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Requested</p>
              <p className="font-medium break-words">{trimmed}</p>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          {stage === 'edit' ? (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full">
                Cancel
              </Button>
              <Button onClick={() => setStage('review')} disabled={!trimmed || trimmed === current} className="w-full">
                Review request
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setStage('edit')} disabled={sending} className="w-full">
                Go back
              </Button>
              <Button onClick={send} disabled={sending} className="w-full">
                {sending ? <Loader2 size={15} className="" aria-hidden="true" /> : null}
                Send request
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}