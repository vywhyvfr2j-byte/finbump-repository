import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, UserPlus } from 'lucide-react';

// One typed-in name: their own budget field and the way to take them back out.
function CustomRow({ entry, onBudget, onRemove }) {
  const [draft, setDraft] = useState(entry.budget ?? '');

  // Saved as it is typed, so the holiday total moves with it.
  const change = (raw) => {
    setDraft(raw);
    const value = raw === '' ? null : Number(raw);
    if (value !== (entry.budget ?? null)) onBudget(entry, value);
  };

  return (
    <div className="flex items-center gap-3 py-2 border-b border-border/60 last:border-0">
      <p className="min-w-0 flex-1 text-sm font-medium truncate">{entry.name}</p>
      <Input
        type="number"
        min="0"
        inputMode="decimal"
        value={draft}
        onChange={(e) => change(e.target.value)}
        placeholder="$"
        aria-label={`Budget for ${entry.name}`}
        className="h-11 w-24 text-right"
      />
      <button
        type="button"
        onClick={() => onRemove(entry)}
        aria-label={`Remove ${entry.name} from the holiday budget`}
        className="ks-hit relative w-8 h-11 shrink-0 flex items-center justify-center text-muted-foreground"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

// Someone the member buys for who is not one of their connections: a typed name
// joins the budget with its own amount and gift list, counted in the total the
// same way a connection is.
export default function BudgetCustomPeople({ entries, onAdd, onBudget, onRemove }) {
  const [name, setName] = useState('');

  const add = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setName('');
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
      <p className="font-display text-base font-semibold flex items-center gap-2">
        <UserPlus size={16} />
        Buying for someone else
      </p>
      <p className="text-xs text-muted-foreground mt-1 mb-3">
        A neighbour, a coworker, anyone who isn&apos;t one of your connections. Type their name and
        they get their own amount and gift list, counted in the total like everyone else.
      </p>

      <div className="flex gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          placeholder="Their name"
          aria-label="Name of someone you're buying for"
          className="h-11 flex-1"
        />
        <Button onClick={add} disabled={!name.trim()} className="h-11 rounded-xl shrink-0">
          <Plus size={16} /> Add
        </Button>
      </div>

      {entries.length > 0 && (
        <div className="mt-3">
          {entries.map((entry) => (
            <CustomRow
              key={entry.personId}
              entry={entry}
              onBudget={onBudget}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
}