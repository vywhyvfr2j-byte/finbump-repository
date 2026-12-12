import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Check, Link2, Plus, Search, Trash2 } from 'lucide-react';

const money = (n) =>
  (Math.round((Number(n) || 0) * 100) / 100).toLocaleString(undefined, { maximumFractionDigits: 2 });

const priceOf = (g) => Number(g.actualCost ?? g.budget) || 0;

// One person's slice of the holiday: what they were given, what their gifts add
// up to, and the three ways to add a line — type it in, search a saved gift, or
// tick one off as bought.
export default function BudgetPersonCard({
  entry,
  lines,
  savedGifts,
  onAddLine,
  onUseSaved,
  onToggleBought,
  onSetAmount,
  onDeleteLine,
}) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [link, setLink] = useState('');
  const [giftQuery, setGiftQuery] = useState('');

  const budget = Number(entry.budget) || 0;
  // Matches the holiday total: the amount set aside is the expectation, unless
  // the gift lines already add up to more.
  const expected = Math.max(budget, lines.reduce((sum, g) => sum + priceOf(g), 0));
  const spent = lines.filter((g) => g.purchased || g.gifted).reduce((sum, g) => sum + priceOf(g), 0);
  const over = budget > 0 && expected > budget;

  const canAdd = title.trim().length > 0;
  const add = () => {
    if (!canAdd) return;
    onAddLine(entry, {
      title: title.trim(),
      amount: amount === '' ? null : Number(amount),
      link: link.trim(),
    });
    setTitle('');
    setAmount('');
    setLink('');
  };

  const q = giftQuery.trim().toLowerCase();
  const matches = q ? savedGifts.filter((g) => (g.title || '').toLowerCase().includes(q)).slice(0, 5) : [];

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-base font-semibold truncate">{entry.name}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Expected ${money(expected)}
            {budget > 0 ? ` of $${money(budget)}` : ''} · Bought ${money(spent)}
          </p>
        </div>
        {over && (
          <span className="text-[11px] font-medium text-destructive shrink-0">
            Over by ${money(expected - budget)}
          </span>
        )}
      </div>

      {lines.length > 0 && (
        <div className="mt-2">
          {lines.map((g) => {
            const bought = !!(g.purchased || g.gifted);
            return (
              <div key={g.id} className="flex items-center gap-2 py-2 border-b border-border/60 last:border-0">
                <button
                  type="button"
                  onClick={() => onToggleBought(g)}
                  aria-pressed={bought}
                  aria-label={bought ? `Mark ${g.title} not bought` : `Mark ${g.title} bought`}
                  className={`ks-hit relative w-6 h-6 shrink-0 rounded-full border-2 flex items-center justify-center ${
                    bought ? 'bg-primary border-primary text-primary-foreground' : 'border-muted-foreground/50'
                  }`}
                >
                  {bought && <Check size={14} />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm truncate ${bought ? 'line-through text-muted-foreground' : ''}`}>
                    {g.title}
                  </p>
                  {g.link && (
                    <a
                      href={g.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-primary inline-flex items-center gap-1"
                    >
                      <Link2 size={11} /> Open item
                    </a>
                  )}
                </div>
                <Input
                  type="number"
                  min="0"
                  inputMode="decimal"
                  defaultValue={g.actualCost ?? g.budget ?? ''}
                  onBlur={(e) => onSetAmount(g, e.target.value)}
                  aria-label={`Amount for ${g.title}`}
                  className="h-11 w-20 text-right"
                />
                <button
                  type="button"
                  onClick={() => onDeleteLine(g)}
                  aria-label={`Remove ${g.title}`}
                  className="ks-hit relative w-8 h-11 shrink-0 flex items-center justify-center text-muted-foreground"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {lines.length === 0 && (
        <p className="text-xs text-muted-foreground mt-2">
          Nothing on {entry.name}&apos;s list yet.
        </p>
      )}

      <div className="rounded-xl border border-border p-3 space-y-2 mt-3">
        <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Add a gift line</p>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What you're getting"
          aria-label={`Gift for ${entry.name}`}
          className="h-11"
        />
        <div className="flex gap-2">
          <Input
            type="number"
            min="0"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Price"
            aria-label={`Price of the gift for ${entry.name}`}
            className="h-11 w-24 text-right"
          />
          <Input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="URL for item (optional)"
            aria-label={`URL for the gift for ${entry.name}`}
            className="h-11 flex-1"
          />
        </div>
        <Button onClick={add} disabled={!canAdd} className="w-full h-11 rounded-xl">
          <Plus size={16} /> Add to {entry.name}&apos;s list
        </Button>
      </div>

      {savedGifts.length > 0 && (
        <div className="mt-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              value={giftQuery}
              onChange={(e) => setGiftQuery(e.target.value)}
              placeholder="Search your saved gifts to add one"
              aria-label={`Search saved gifts for ${entry.name}`}
              className="h-11 pl-9"
            />
          </div>
          {matches.length > 0 && (
            <div className="mt-2 space-y-1">
              {matches.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    onUseSaved(g);
                    setGiftQuery('');
                  }}
                  className="w-full flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-left"
                >
                  <span className="text-sm truncate">{g.title}</span>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {priceOf(g) > 0 ? `$${money(priceOf(g))}` : 'Add'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}