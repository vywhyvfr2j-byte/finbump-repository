import React, { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { CATEGORIES } from '@/lib/giftConstants';

const GIFT_STATUSES = ['Idea', 'Purchased', 'Gifted'];

export default function BulkActionBar({ count, onClear, onDelete, onMoveCategory, onSetStatus }) {
  const [moveCat, setMoveCat] = useState('');
  const [status, setStatus] = useState('');
  if (count === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-[76px] z-40 max-w-[440px] mx-auto px-4">
      <div className="rounded-2xl bg-card border border-border shadow-lg p-3 flex items-center gap-2">
        <span className="text-sm font-medium flex-1 min-w-0">
          {count} selected
        </span>
        {onSetStatus && (
          <ResponsiveSelect
            value={status}
            onValueChange={(v) => {
              onSetStatus(v);
              setStatus('');
            }}
            options={GIFT_STATUSES.map((s) => ({ value: s, label: s }))}
            placeholder="Set status…"
            ariaLabel="Set status"
            className="h-9 w-[130px] shrink-0"
          />
        )}
        {onMoveCategory && (
          <ResponsiveSelect
            value={moveCat}
            onValueChange={(v) => {
              onMoveCategory(v);
              setMoveCat('');
            }}
            options={CATEGORIES.map((c) => ({ value: c, label: c }))}
            placeholder="Move to…"
            ariaLabel="Move to category"
            className="h-9 w-[120px] shrink-0"
          />
        )}
        <Button variant="destructive" size="sm" onClick={onDelete} className="h-9 shrink-0">
          <Trash2 size={15} /> Delete
        </Button>
        <Button variant="ghost" size="icon" onClick={onClear} aria-label="Clear selection" className="h-11 w-11 shrink-0">
          <X size={16} />
        </Button>
      </div>
    </div>
  );
}