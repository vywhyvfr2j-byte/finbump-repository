import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useKeepsake } from '@/lib/keepsakeStore';
import { useI18n } from '@/lib/i18n/I18nContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Loader2, ShieldCheck } from 'lucide-react';
import ConfirmChangeDialog from './ConfirmChangeDialog';

// The nickname is the name FinBump uses everywhere, so it is the one account
// detail a person can change themselves — and only after a six-digit code has
// been emailed to the account's own address, so nobody can rename themselves on
// a device they don't own. The change is then shown for confirmation before it
// is written.
export default function NicknameEditor() {
  const { t } = useI18n();
  const { settings, updateSettings } = useKeepsake();
  const [step, setStep] = useState('locked'); // locked → code → verified
  const [code, setCode] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [saving, setSaving] = useState(false);

  const email = settings.email || '';
  const current = (settings.nickname || '').trim();
  const next = draft.trim();

  const requestCode = async () => {
    setSending(true);
    try {
      await base44.functions.invoke('request-profile-verification', {});
      setCode('');
      setStep('code');
    } catch (err) {
      toast({
        title: err?.response?.data?.error || t('myProfile.codeSendFailed'),
        variant: 'destructive',
        duration: 5000,
      });
    } finally {
      setSending(false);
    }
  };

  const confirmCode = async () => {
    if (code.length !== 6) return;
    setVerifying(true);
    try {
      await base44.functions.invoke('verify-profile-code', { code });
      setDraft(settings.nickname || '');
      setStep('verified');
    } catch (err) {
      toast({
        title: err?.response?.data?.error || t('myProfile.codeInvalid'),
        variant: 'destructive',
        duration: 5000,
      });
    } finally {
      setVerifying(false);
    }
  };

  const saveNickname = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({ nickname: next });
      updateSettings({ nickname: next });
      toast({ title: t('myProfile.nameSaved') });
      setReviewing(false);
      setStep('locked');
      setDraft('');
    } catch {
      toast({ title: t('myProfile.nicknameSaveFailed'), variant: 'destructive', duration: 5000 });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-border p-4" aria-labelledby="nickname-heading">
      <h2 id="nickname-heading" className="font-display text-base font-semibold">
        {t('myProfile.nickname')}
      </h2>
      <p className="text-xs text-muted-foreground mt-0.5 mb-3">{t('myProfile.nicknameHint')}</p>

      <Input
        id="account-nickname"
        aria-label={t('myProfile.nickname')}
        value={step === 'verified' ? draft : current}
        onChange={step === 'verified' ? (e) => setDraft(e.target.value) : undefined}
        disabled={step !== 'verified'}
        maxLength={60}
        className="h-11"
        placeholder={t('myProfile.nicknamePlaceholder')}
        autoComplete="nickname"
      />

      {step === 'locked' && (
        <>
          <p className="text-xs text-muted-foreground mt-2">{t('myProfile.verifyToEdit')}</p>
          <Button variant="outline" onClick={requestCode} disabled={sending} className="w-full mt-2">
            {sending ? (
              <Loader2 size={15} className="" aria-hidden="true" />
            ) : (
              <ShieldCheck size={15} aria-hidden="true" />
            )}
            {t('myProfile.sendCode')}
          </Button>
        </>
      )}

      {step === 'code' && (
        <div className="mt-3 space-y-2">
          <p className="text-xs text-muted-foreground">{t('myProfile.codeSentTo', { email })}</p>
          <label htmlFor="account-verification-code" className="block text-xs font-medium text-muted-foreground">
            {t('myProfile.codeLabel')}
          </label>
          <Input
            id="account-verification-code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            className="h-11 tracking-[0.4em] text-center"
          />
          <Button onClick={confirmCode} disabled={verifying || code.length !== 6} className="w-full">
            {verifying ? <Loader2 size={15} className="" aria-hidden="true" /> : null}
            {t('myProfile.confirmCode')}
          </Button>
          <button
            type="button"
            onClick={requestCode}
            disabled={sending}
            className="w-full min-h-[2.75rem] text-xs text-primary hover:underline disabled:opacity-50"
          >
            {t('myProfile.resendCode')}
          </button>
        </div>
      )}

      {step === 'verified' && (
        <div className="mt-2 space-y-2">
          <Button onClick={() => setReviewing(true)} disabled={!next || next === current} className="w-full">
            {t('myProfile.saveName')}
          </Button>
          <button
            type="button"
            onClick={() => {
              setStep('locked');
              setDraft('');
            }}
            className="w-full min-h-[2.75rem] text-xs text-muted-foreground hover:underline"
          >
            Cancel
          </button>
        </div>
      )}

      <ConfirmChangeDialog
        open={reviewing}
        onOpenChange={setReviewing}
        label={t('myProfile.nickname')}
        from={current}
        to={next}
        onConfirm={saveNickname}
        saving={saving}
      />
    </section>
  );
}