import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Search } from 'lucide-react';
import { sortPeopleForPicker, defaultPersonId } from '@/lib/peopleConstants';

// One row per connection: a switch to bring them into the budget, and — once
// they are in — the amount set aside for them.
function PersonRow({ person, entry, onToggle, onBudget }) {
  const [draft, setDraft] = useState(entry?.budget ?? '');
  const included = !!entry;

  // The amount is saved as it is typed, so the holiday total moves with it
  // instead of waiting for the field to lose focus.
  const change = (raw) => {
    setDraft(raw);
    const value = raw === '' ? null : Number(raw);
    if (value !== (entry?.budget ?? null)) onBudget(person, value);
  };

  return (
    <div className="flex items-center gap-3 py-2 border-b border-border/60 last:border-0">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium truncate">{person.name}</p>
        {person.relation && <p className="text-[11px] text-muted-foreground truncate">{person.relation}</p>}
      </div>
      {included && (
        <Input
          type="number"
          min="0"
          inputMode="decimal"
          value={draft}
          onChange={(e) => change(e.target.value)}
          placeholder="$"
          aria-label={`Budget for ${person.name}`}
          className="h-11 w-24 text-right"
        />
      )}
      <Switch
        checked={included}
        onCheckedChange={(checked) => onToggle(person, checked)}
        aria-label={`Include ${person.name} in the holiday budget`}
      />
    </div>
  );
}

export default function BudgetPeoplePicker({ people, included, onToggle, onBudget }) {
  const [query, setQuery] = useState('');
  const byId = Object.fromEntries((included || []).map((p) => [String(p.personId), p]));
  const q = query.trim().toLowerCase();
  const sorted = sortPeopleForPicker(people || []);
  // The partner or spouse leads the list, so the person most gifts are for is
  // never buried in the middle of it.
  const partnerId = defaultPersonId(people || []);
  const partnerIndex = partnerId ? sorted.findIndex((p) => p.id === partnerId) : -1;
  if (partnerIndex > 0) sorted.unshift(...sorted.splice(partnerIndex, 1));
  const rows = q
    ? sorted.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.preferredName || '').toLowerCase().includes(q) ||
          (p.relation || '').toLowerCase().includes(q)
      )
    : sorted;

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
      <p className="font-display text-base font-semibold">Who&apos;s in this budget</p>
      <p className="text-xs text-muted-foreground mt-1 mb-3">
        Turn on the people you&apos;re buying for, then set what you plan to spend on each.
      </p>

      {sorted.length > 6 && (
        <div className="relative mb-2">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find someone"
            aria-label="Find someone in your connections"
            className="h-11 pl-9"
          />
        </div>
      )}

      <div>
        {rows.map((p) => (
          <PersonRow
            key={p.id}
            person={p}
            entry={byId[String(p.id)]}
            onToggle={onToggle}
            onBudget={onBudget}
          />
        ))}
        {rows.length === 0 && (
          <p className="text-xs text-muted-foreground py-3">
            {sorted.length === 0
              ? 'No connections yet — add someone below instead.'
              : 'No one matches that search.'}
          </p>
        )}
      </div>
    </div>
  );
}