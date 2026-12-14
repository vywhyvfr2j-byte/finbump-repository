import React from 'react';
import { Button } from '@/components/ui/button';
import { safeJson } from '@/lib/iapProbe';
import { Copy, ClipboardList } from 'lucide-react';

// Every probe attempt, newest first, exactly as it came back.
export default function ProbeLog({ log }) {
  const copy = () => {
    navigator.clipboard?.writeText(safeJson(log));
  };

  return (
    <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClipboardList size={16} className="text-primary" />
          <p className="text-sm font-semibold">Log</p>
        </div>
        {log.length > 0 && (
          <Button variant="outline" size="sm" onClick={copy}>
            <Copy size={14} />
            Copy all
          </Button>
        )}
      </div>

      {log.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          Nothing yet. Run a purchase to see what the bridge returns.
        </p>
      ) : (
        <div className="space-y-2">
          {log.map((entry, i) => (
            <pre
              key={`${entry.at}-${i}`}
              className="text-[11px] leading-relaxed whitespace-pre-wrap break-words bg-muted/40 rounded-xl p-3"
            >
              {safeJson(entry)}
            </pre>
          ))}
        </div>
      )}
    </div>
  );
}