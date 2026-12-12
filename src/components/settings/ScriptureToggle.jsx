import React, { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useKeepsake } from '@/lib/keepsakeStore';

const TRADITIONS = [
  { value: 'christian', label: 'Christian' },
  { value: 'jewish', label: 'Jewish' },
  { value: 'muslim', label: 'Muslim' },
  { value: 'hindu', label: 'Hindu' },
  { value: 'buddhist', label: 'Buddhist' },
  { value: 'other', label: 'Other' },
];

// The daily scripture switch. The verse follows a faith tradition, so turning it
// on without one asks for the tradition first — the switch only goes on once a
// tradition is chosen, and stays off if the member backs out.
export default function ScriptureToggle({ checked, label, ariaLabel, onChange }) {
  const { settings } = useKeepsake();
  const [open, setOpen] = useState(false);
  const [tradition, setTradition] = useState('');
  const [other, setOther] = useState('');

  const handleToggle = (next) => {
    if (!next) {
      onChange({ encouragementScripture: false });
      return;
    }
    if (settings.faithTradition) {
      onChange({ encouragementScripture: true });
      return;
    }
    setTradition('');
    setOther('');
    setOpen(true);
  };

  const confirm = () => {
    if (!tradition) return;
    onChange({
      encouragementScripture: true,
      faithTradition: tradition,
      faithTraditionOther: tradition === 'other' ? other.trim() : '',
    });
    setOpen(false);
  };

  return (
    <>
      <Switch checked={checked} onCheckedChange={handleToggle} aria-label={ariaLabel || label} />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Choose a faith tradition</DialogTitle>
            <DialogDescription>
              Your daily verse is drawn from the tradition you pick. You can change it anytime in Settings.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-2">
            {TRADITIONS.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTradition(t.value)}
                aria-pressed={tradition === t.value}
                className={`min-h-11 rounded-xl border px-3 text-sm font-medium  ${
                  tradition === t.value
                    ? 'border-primary bg-primary/10 text-foreground'
                    : 'border-border bg-card hover:bg-secondary/40'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tradition === 'other' && (
            <Input
              value={other}
              onChange={(e) => setOther(e.target.value)}
              placeholder="Your specific tradition (e.g. Sikh, Bahá'í)"
              aria-label="Your specific faith tradition"
              className="h-11"
            />
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setOpen(false)}>
              Not now
            </Button>
            <Button className="flex-1" onClick={confirm} disabled={!tradition}>
              Turn on scripture
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}