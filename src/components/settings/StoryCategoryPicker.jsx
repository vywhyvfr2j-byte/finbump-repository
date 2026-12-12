import React from 'react';
import { Check } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { STORY_CATEGORIES, SUGGESTED_CATEGORIES } from '@/lib/content/storyCategories';

// Which "A true story" categories the daily feed draws from, listed in place
// with the platform's own checkboxes — nothing is drawn as a menu by the page.
// Empty selection means "all categories".
export default function StoryCategoryPicker({ value, onChange }) {
  const selected = Array.isArray(value) ? value.filter(Boolean) : [];
  const allSelected = selected.length === 0;

  const toggle = (key) => {
    if (selected.includes(key)) {
      onChange(selected.filter((k) => k !== key));
    } else {
      onChange([...selected, key]);
    }
  };

  return (
    <div className="rounded-md border border-input">
      <div className="p-3 border-b border-border flex items-center justify-between">
        <span className="text-sm font-medium">Story categories</span>
        <button
          type="button"
          onClick={() => onChange([])}
          className="text-xs text-primary hover:underline"
        >
          {allSelected ? 'Clear all' : 'Reset to all'}
        </button>
      </div>
      <div className="max-h-[280px] overflow-y-auto p-1">
        {STORY_CATEGORIES.map((c) => {
          const checked = allSelected || selected.includes(c.key);
          return (
            <label
              key={c.key}
              className="flex min-h-12 items-center gap-3 px-2 py-2 rounded-md cursor-pointer"
            >
              <Checkbox
                checked={checked}
                onCheckedChange={() => {
                  if (allSelected) {
                    // First explicit choice: start from only this category.
                    onChange([c.key]);
                  } else {
                    toggle(c.key);
                  }
                }}
              />
              <span className="text-sm">{c.label}</span>
              {allSelected && (
                <Check size={14} className="ml-auto text-primary opacity-80" />
              )}
            </label>
          );
        })}
      </div>
      {SUGGESTED_CATEGORIES.length > 0 && (
        <div className="p-3 border-t border-border bg-muted/40">
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
            Suggested other categories
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_CATEGORIES.map((s) => (
              <span
                key={s}
                className="text-[11px] px-2 py-0.5 rounded-full bg-card border border-border text-muted-foreground"
              >
                {s}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground mt-2">
            We can break these out into their own filters on request.
          </p>
        </div>
      )}
    </div>
  );
}