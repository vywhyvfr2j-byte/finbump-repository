import React from 'react';
import { Users, Share2, Search, MoreHorizontal, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';

// The four answers the signup asks for, kept in one place so the report reads
// the same keys the question writes.
export const REFERRAL_OPTIONS = [
  { value: 'friend_family', label: 'Friend or family', icon: Users },
  { value: 'social', label: 'Social media', icon: Share2 },
  { value: 'search', label: 'Search engine', icon: Search },
  { value: 'other', label: 'Other', icon: MoreHorizontal },
];

// One tap, asked once, during setup. The answer is what tells the owner where
// members actually come from, so it is required to move on.
export default function ReferralSourceStep({ value, other, onChange, onOtherChange }) {
  return (
    <div className="px-2">
      <h2 className="font-display text-2xl font-semibold mb-2">How did you find FinBump?</h2>
      <p className="text-muted-foreground text-sm mb-5">
        One tap. It tells us where to spend our time finding more people like you.
      </p>

      <div className="space-y-2.5">
        {REFERRAL_OPTIONS.map((opt) => {
          const selected = value === opt.value;
          const Icon = opt.icon;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-pressed={selected}
              className={`w-full flex items-center gap-3 rounded-2xl border-2 p-4 text-left  ${
                selected ? 'border-primary bg-primary/5' : 'border-border bg-card'
              }`}
            >
              <Icon size={20} className="text-primary shrink-0" />
              <span className="text-sm font-medium">{opt.label}</span>
              {selected && <Check size={20} className="text-primary ml-auto shrink-0" />}
            </button>
          );
        })}
      </div>

      {value === 'other' && (
        <div className="mt-3">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
            Where did you hear about us? (optional)
          </label>
          <Input
            value={other}
            onChange={(e) => onOtherChange(e.target.value)}
            placeholder="e.g. My daughter showed me"
            className="h-11 text-base"
          />
        </div>
      )}
    </div>
  );
}