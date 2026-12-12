import React from 'react';
import { Link } from 'react-router-dom';
import { Crown } from 'lucide-react';
import { useI18n } from '@/lib/i18n/I18nContext';

// Shown when a member on the 7-day free trial uses up their daily AI allowance.
// It names the trial limit and the larger allowance a paid membership includes,
// so the cap is never a dead end — and links to the plans.
export default function TrialLimitNotice({ trialLimit, paidLimit }) {
  const { t } = useI18n();
  return (
    <div className="rounded-xl border border-accent/40 bg-accent/10 px-3 py-2.5 text-center">
      <p className="text-xs text-foreground leading-relaxed">
        {t('trial.aiLimit', { trialLimit, paidLimit })}
      </p>
      <Link
        to="/settings"
        className="inline-flex items-center justify-center gap-1.5 mt-1 min-h-[2.75rem] px-3 text-xs font-semibold text-primary"
      >
        <Crown size={14} aria-hidden="true" />
        {t('trial.seePlans')}
      </Link>
    </div>
  );
}