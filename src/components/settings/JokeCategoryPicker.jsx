import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { JOKE_CATEGORIES } from '@/lib/content/jokeCategories';

// Which joke categories the daily joke draws from, listed in place with the
// platform's own checkboxes — nothing is drawn as a menu by the page. Empty
// selection means "all categories".
export default function JokeCategoryPicker({ value, onChange }) {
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
        <span className="text-sm font-medium">Joke categories</span>
        <button
          type="button"
          onClick={() => onChange([])}
          className="text-xs text-primary hover:underline"
        >
          {allSelected ? 'Clear all' : 'Reset to all'}
        </button>
      </div>
      <div className="max-h-[280px] overflow-y-auto p-1">
        {JOKE_CATEGORIES.map((c) => {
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
            </label>
          );
        })}
      </div>
    </div>
  );
}