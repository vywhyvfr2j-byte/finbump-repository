import React from 'react';
import { Input } from '@/components/ui/input';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { sortPeopleForPicker, personFullName } from '@/lib/peopleConstants';
import { useI18n } from '@/lib/i18n/I18nContext';

// Sentinel id for "someone who isn't a saved contact" — the reminder then keeps
// the typed name as plain text instead of quietly creating a contact.
export const OTHER_ID = '__other__';

// Contact picker for the Home quick-reminder sheet. The list is the platform's
// own picker, so a phone opens its system list rather than one drawn by the
// page; the last entry lets the member write in a name that isn't saved yet.
export default function QuickReminderContactPicker({ people, value, onChange }) {
  const { t } = useI18n();
  const sorted = sortPeopleForPicker(people || []);
  const writingIn = value.personId === OTHER_ID;

  const options = [
    ...sorted.map((p) => ({
      value: p.id,
      label: p.relation ? `${personFullName(p)} — ${p.relation}` : personFullName(p),
    })),
    { value: OTHER_ID, label: t('home.quickReminderOther') },
  ];

  return (
    <div>
      <ResponsiveSelect
        value={value.personId || ''}
        onValueChange={(next) =>
          onChange(
            next === OTHER_ID
              ? { personId: OTHER_ID, otherName: value.otherName || '' }
              : { personId: next, otherName: '' },
          )
        }
        options={options}
        placeholder={t('home.quickReminderPickWho')}
        ariaLabel={t('home.quickReminderWho')}
        className="h-12 rounded-xl bg-card"
      />

      {writingIn && (
        <Input
          value={value.otherName || ''}
          onChange={(e) => onChange({ personId: OTHER_ID, otherName: e.target.value })}
          placeholder={t('home.quickReminderOtherPlaceholder')}
          aria-label={t('home.quickReminderOtherPlaceholder')}
          maxLength={60}
          autoFocus
          className="h-12 mt-2"
        />
      )}
    </div>
  );
}