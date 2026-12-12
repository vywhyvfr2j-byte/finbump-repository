import React from 'react';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { useI18n } from '@/lib/i18n/I18nContext';

// Who the year is about: everyone, or one person whose own notes and photos the
// reflection then gathers. Only people with something to show are offered, and
// the whole control stays out of the way when there is nobody to pick.
export default function YearPersonFilter({ people, value, onChange }) {
  const { t } = useI18n();
  if (!people.length) return null;

  return (
    <div className="mb-4">
      <ResponsiveSelect
        value={value || 'all'}
        onValueChange={(next) => onChange(next === 'all' ? '' : next)}
        options={[
          { value: 'all', label: t('memorySummary.everyone') },
          ...people.map((person) => ({
            value: String(person.id),
            label: person.preferredName || person.name,
          })),
        ]}
        placeholder={t('memorySummary.everyone')}
        ariaLabel={t('memorySummary.whoAria')}
        className="h-11 rounded-xl bg-card"
      />
    </div>
  );
}