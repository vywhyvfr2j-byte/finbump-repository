import React from 'react';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { sortPeopleForPicker, personFullName, personInitials } from '@/lib/peopleConstants';
import { Image } from '@/components/ui/image';
import { useI18n } from '@/lib/i18n/I18nContext';

// Sentinel used instead of an empty string, which the Select control reserves
// for "nothing chosen yet".
export const NO_CONNECTION = 'none';

// Dropdown listing every connection (contact). Each row shows the contact's
// thumbnail — their photo, or their first and last initials — so two friends who
// share a first name are told apart at a glance.
export default function ConnectionPicker({ people = [], value, onChange, id, placeholder }) {
  const { t } = useI18n();

  return (
    <ResponsiveSelect
      value={value || NO_CONNECTION}
      onValueChange={(next) => onChange(next === NO_CONNECTION ? '' : next)}
      options={[
        { value: NO_CONNECTION, label: t('timeline.noConnection') },
        ...sortPeopleForPicker(people).map((p) => ({
          value: p.id,
          label: (
            <span className="flex items-center gap-2">
              {p.photoUrl ? (
                <Image src={p.photoUrl} alt="" fittingType="fill" className="w-5 h-5 rounded-full shrink-0" />
              ) : (
                <span
                  className="w-5 h-5 rounded-full bg-secondary text-[10px] font-semibold flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  {personInitials(p)}
                </span>
              )}
              <span className="truncate">{personFullName(p)}</span>
            </span>
          ),
        })),
      ]}
      placeholder={placeholder || t('timeline.linkPerson')}
      ariaLabel={placeholder || t('timeline.linkPerson')}
      id={id}
      className="h-11"
    />
  );
}