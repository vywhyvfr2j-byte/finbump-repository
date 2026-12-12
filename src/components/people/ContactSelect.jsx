import React from 'react';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { sortPeopleForPicker, personFullName, personInitials } from '@/lib/peopleConstants';
import { Image } from '@/components/ui/image';
import { cn } from '@/lib/utils';

// A contact's thumbnail: their photo, or their first and last initials, so two
// friends who share a first name are told apart at a glance.
function ContactThumb({ person, className }) {
  if (person.photoUrl) {
    return (
      <Image
        src={person.photoUrl}
        alt=""
        fittingType="fill"
        className={cn('w-6 h-6 rounded-full shrink-0', className)}
      />
    );
  }
  return (
    <span
      className={cn(
        'w-6 h-6 rounded-full bg-secondary text-[10px] font-semibold flex items-center justify-center shrink-0',
        className
      )}
      aria-hidden="true"
    >
      {personInitials(person)}
    </span>
  );
}

// Contact dropdown that carries each connection's thumbnail, both in the list
// and on the closed trigger, so the chosen person is recognizable at a glance.
export default function ContactSelect({ people = [], value, onChange, placeholder, id, className }) {
  return (
    <ResponsiveSelect
      value={value || ''}
      onValueChange={onChange}
      options={sortPeopleForPicker(people).map((p) => ({
        value: p.id,
        label: (
          <span className="flex min-w-0 items-center gap-2">
            <ContactThumb person={p} />
            <span className="truncate">{personFullName(p)}</span>
          </span>
        ),
      }))}
      placeholder={placeholder}
      ariaLabel={placeholder}
      id={id}
      className={cn('h-11 w-full', className)}
    />
  );
}