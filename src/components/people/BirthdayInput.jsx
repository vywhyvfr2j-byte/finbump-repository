import React, { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import ResponsiveSelect from '@/components/ui/responsive-select';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// A connection's birthday is often known as a month and day only, so the year
// is optional. A date without a year is stored "MM-DD"; when the year is known
// it is stored as the full "YYYY-MM-DD". Both forms are read everywhere the
// birthday is used (reminders, occasions, card and gift context).
function parse(value) {
  const parts = String(value || '').split('-');
  if (parts.length === 3) {
    return { year: parts[0], month: String(Number(parts[1]) || ''), day: String(Number(parts[2]) || '') };
  }
  if (parts.length === 2) {
    return { year: '', month: String(Number(parts[0]) || ''), day: String(Number(parts[1]) || '') };
  }
  return { year: '', month: '', day: '' };
}

function build(month, day, year) {
  if (!month || !day) return '';
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return year ? `${year}-${mm}-${dd}` : `${mm}-${dd}`;
}

export default function BirthdayInput({ value, onChange, disabled = false }) {
  const [parts, setParts] = useState(() => parse(value));

  // Follow the stored value when it changes from outside (another person
  // selected, form reset) without clobbering what is being typed.
  useEffect(() => {
    if ((value || '') !== build(parts.month, parts.day, parts.year)) setParts(parse(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const commit = (next) => {
    setParts(next);
    onChange(build(next.month, next.day, next.year));
  };

  return (
    <div className="grid grid-cols-[1.5fr_0.8fr_1fr] gap-2">
      <ResponsiveSelect
        value={parts.month}
        onValueChange={(m) => commit({ ...parts, month: m })}
        options={MONTHS.map((label, i) => ({ value: String(i + 1), label }))}
        placeholder="Month"
        ariaLabel="Birth month"
        disabled={disabled}
        className="h-11"
      />
      <Input
        type="number"
        min="1"
        max="31"
        value={parts.day}
        onChange={(e) => commit({ ...parts, day: e.target.value })}
        disabled={disabled}
        placeholder="Day"
        aria-label="Birth day"
        className="h-11"
      />
      <Input
        type="number"
        min="1900"
        max={new Date().getFullYear()}
        value={parts.year}
        onChange={(e) => commit({ ...parts, year: e.target.value })}
        disabled={disabled}
        placeholder="Year (optional)"
        aria-label="Birth year (optional)"
        className="h-11"
      />
    </div>
  );
}