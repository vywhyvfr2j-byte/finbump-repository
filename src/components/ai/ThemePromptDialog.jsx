import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const GIFT_THEMES = ['Cozy & comforting', 'Fun & playful', 'Practical everyday', 'Sentimental keepsake', 'Something to do together', 'Small touch under $25'];
const CARD_THEMES = ['Warm & heartfelt', 'Funny & light', 'A milestone year', 'Shared memories', 'A prayer for them', 'Short and simple'];

// Asked before an AI gift or card request is made: the ideas need a direction
// from the user to be worth anything, so the theme is collected first and then
// handed to the request alongside the person's profile.
export default function ThemePromptDialog({ open, onOpenChange, kind = 'gift', personName = '', onConfirm }) {
  const [theme, setTheme] = useState('');
  const themes = kind === 'card' ? CARD_THEMES : GIFT_THEMES;
  const who = personName || 'them';

  useEffect(() => {
    if (open) setTheme('');
  }, [open]);

  const submit = () => {
    const value = theme.trim();
    if (!value) return;
    onConfirm(value);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[440px] rounded-2xl">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-base">
            {kind === 'card' ? `What's the theme of the card for ${who}?` : `What's the theme of the gift for ${who}?`}
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed">
            {kind === 'card'
              ? 'Tell us the angle you want — it shapes every message we write.'
              : 'Tell us the direction you want — it shapes every idea we suggest.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5">
          <Input
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            placeholder={kind === 'card' ? 'e.g. a milestone birthday, shared memories' : 'e.g. gardening, cozy nights in, under $50'}
            className="h-11"
            autoFocus
            onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
          />
          <div className="flex flex-wrap gap-1.5">
            {themes.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border  ${
                  theme === t ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border hover:bg-secondary/60'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <DialogFooter className="flex-row gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1 h-11 rounded-xl">
            Cancel
          </Button>
          <Button onClick={submit} disabled={!theme.trim()} className="flex-1 h-11 rounded-xl">
            {kind === 'card' ? 'Write cards' : 'Find ideas'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}