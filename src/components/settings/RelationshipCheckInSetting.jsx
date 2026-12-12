import React from 'react';
import { useKeepsake } from '@/lib/keepsakeStore';
import { CHECK_IN_CADENCE_OPTIONS, resolveCheckInDays } from '@/lib/content/relationshipCheckIns';
import ResponsiveSelect from '@/components/ui/responsive-select';

// How often the relationship check-in comes back. The user picks the cadence
// here; the reminder reads it (buildNotifications), so the pause stays an
// invitation at a rhythm that suits them rather than a fixed nag.
export default function RelationshipCheckInSetting() {
  const { settings, updateSettings } = useKeepsake();
  const days = resolveCheckInDays(settings.relationshipCheckInDays);

  return (
    <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
      <div>
        <p className="text-sm font-medium">Relationship check-in</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          A gentle nudge to pause and notice how you&apos;re nurturing your partnership. Choose how often it returns.
        </p>
      </div>
      <ResponsiveSelect
        value={String(days)}
        onValueChange={(v) => updateSettings({ relationshipCheckInDays: Number(v) })}
        options={CHECK_IN_CADENCE_OPTIONS.map((o) => ({ value: String(o.value), label: o.label }))}
        ariaLabel="How often the relationship check-in returns"
        title="Relationship check-in"
        className="h-11"
      />
    </div>
  );
}