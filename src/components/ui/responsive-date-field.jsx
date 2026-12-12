import React, { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { isNativeApp } from '@/lib/nativeApp';
import { cn } from '@/lib/utils';

// A date field that matches the app's own sheet pattern. On the website it is
// the plain <input type="date"> the app always used; in the store app it opens
// the shadcn calendar in a bottom sheet instead of the WebView's native picker.
// The value it hands back is always 'YYYY-MM-DD', exactly as before.

function toDate(value) {
  if (!value) return undefined;
  const [y, m, d] = String(value).split('-').map(Number);
  if (!y || !m || !d) return undefined;
  const date = new Date(y, m - 1, d);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function toValue(date) {
  if (!date) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function label(value) {
  const date = toDate(value);
  return date
    ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Choose a date';
}

export default function ResponsiveDateField({ id, value, onChange, className, ariaLabel }) {
  const [open, setOpen] = useState(false);

  if (!isNativeApp()) {
    return (
      <Input
        id={id}
        type="date"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className={className}
        aria-label={ariaLabel}
      />
    );
  }

  return (
    <>
      <button
        id={id}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={ariaLabel}
        className={cn(
          'flex h-11 w-full items-center gap-2 rounded-md border border-input bg-transparent px-3 text-left text-sm',
          !value && 'text-muted-foreground',
          className
        )}
      >
        <CalendarDays size={16} className="shrink-0" />
        <span className="truncate">{label(value)}</span>
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl">
          <SheetHeader>
            <SheetTitle>{ariaLabel || 'Choose a date'}</SheetTitle>
          </SheetHeader>
          <div className="flex justify-center pb-6">
            <Calendar
              mode="single"
              selected={toDate(value)}
              onSelect={(date) => {
                onChange(toValue(date));
                setOpen(false);
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}