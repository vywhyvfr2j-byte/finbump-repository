import React from 'react';
import { CalendarDays, X } from 'lucide-react';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { useI18n } from '@/lib/i18n/I18nContext';

// Month / year jump for the timeline, so any month or year of entries is one
// pick away. Years come from the timeline itself, so nothing empty is offered.
export default function TimelineDateFilter({ year, month, years, onChange }) {
  const { t, language } = useI18n();
  const locale = language === 'es' ? 'es-ES' : 'en-US';
  const months = Array.from({ length: 12 }, (_, i) => ({
    value: String(i),
    label: new Date(2024, i, 1).toLocaleDateString(locale, { month: 'long' }),
  }));
  const active = year !== 'all' || month !== 'all';

  if (!years.length) return null;

  return (
    <div className="flex items-center gap-2 mb-3">
      <CalendarDays size={15} className="shrink-0" />
      <ResponsiveSelect
        value={year}
        onValueChange={(v) => onChange({ year: v, month })}
        options={[
          { value: 'all', label: t('timeline.yearAll') },
          ...years.map((y) => ({ value: String(y), label: String(y) })),
        ]}
        ariaLabel={t('timeline.filterYearLabel')}
        className="h-10 rounded-xl bg-card flex-1"
      />
      <ResponsiveSelect
        value={month}
        onValueChange={(v) => onChange({ year, month: v })}
        options={[
          { value: 'all', label: t('timeline.monthAll') },
          ...months.map((m) => ({ value: m.value, label: m.label })),
        ]}
        ariaLabel={t('timeline.filterMonthLabel')}
        className="h-10 rounded-xl bg-card flex-1"
      />
      {active && (
        <button
          type="button"
          onClick={() => onChange({ year: 'all', month: 'all' })}
          aria-label={t('timeline.clearDateFilter')}
          className="shrink-0 h-10 w-10 flex items-center justify-center rounded-xl text-primary hover:bg-secondary/60 "
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}