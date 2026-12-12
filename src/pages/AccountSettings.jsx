import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useKeepsake } from '@/lib/keepsakeStore';
import TopNav from '@/components/TopNav';
import NicknameEditor from '@/components/account/NicknameEditor';
import LockedAccountField from '@/components/account/LockedAccountField';
import ChangeRequestDialog from '@/components/account/ChangeRequestDialog';

// One page for the details that identify the person: the nickname FinBump uses,
// and the name and email their login account holds.
export default function AccountSettings() {
  const { settings, updateSettings } = useKeepsake();
  const [name, setName] = useState(settings.preferredName || '');
  const [email, setEmail] = useState(settings.email || '');
  const [requestField, setRequestField] = useState(null); // 'name' | 'email' | null

  // Read the account itself, so the page is right even when it is opened
  // directly rather than from My Profile.
  useEffect(() => {
    base44.auth.me().then((user) => {
      setName(user.full_name || '');
      setEmail(user.email || '');
      updateSettings({ preferredName: user.full_name || '', email: user.email || '' });
    });
  }, []);

  return (
    <div className="min-h-[100dvh] bg-background max-w-[440px] mx-auto pb-[calc(5.5rem_+_env(safe-area-inset-bottom))]">
      <TopNav title="Account details" subtitle="Name, nickname and email" back />

      <div className="px-5 space-y-4">
        <p className="text-xs text-muted-foreground">
          The nickname is the name FinBump uses — on Home, in cards and in invitations. Your name and email
          are held by your login account, so those changes go through support.
        </p>

        <NicknameEditor />

        <LockedAccountField
          label="Name on your account"
          value={name}
          hint="This is the name on your login account. If it is misspelled, set a nickname above — FinBump uses that everywhere."
          status="locked"
          actionLabel="Ask us to change it"
          onRequest={() => setRequestField('name')}
        />

        <LockedAccountField
          label="Email address"
          value={email}
          hint="This is how you sign in and where reminders are sent. A new address is confirmed with you before it is switched."
          status="verified"
          icon="mail"
          actionLabel="Ask us to change it"
          onRequest={() => setRequestField('email')}
        />

        <p className="text-center text-xs text-muted-foreground">
          Every change is shown to you for confirmation before it is saved or sent.
        </p>
      </div>

      <ChangeRequestDialog
        open={requestField !== null}
        onOpenChange={(open) => {
          if (!open) setRequestField(null);
        }}
        field={requestField}
        current={requestField === 'email' ? email : name}
      />
    </div>
  );
}