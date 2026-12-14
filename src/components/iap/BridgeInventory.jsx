import React from 'react';
import { PlugZap } from 'lucide-react';

// What the native purchase bridge exposes. Rendered as raw text so it can be
// read and copied exactly as the device reports it.
export default function BridgeInventory({ native, hasBridge, hasIap, bridgeLines, iapLines }) {
  return (
    <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
      <div className="flex items-center gap-2">
        <PlugZap size={16} className="text-primary" />
        <p className="text-sm font-semibold">Bridge inventory</p>
      </div>

      <div className="text-xs space-y-1">
        <p>
          Store build: <span className="font-medium">{native ? 'yes' : 'no'}</span>
        </p>
        <p>
          base44NativeBridge: <span className="font-medium">{hasBridge ? 'present' : 'missing'}</span>
        </p>
        <p>
          iap object: <span className="font-medium">{hasIap ? 'present' : 'missing'}</span>
        </p>
      </div>

      {!native && (
        <p className="text-xs text-muted-foreground">
          The bridge only exists inside the iOS store app. Open this screen there.
        </p>
      )}

      <div>
        <p className="text-xs font-medium mb-1">On base44NativeBridge</p>
        <pre className="text-[11px] leading-relaxed whitespace-pre-wrap break-words bg-muted/40 rounded-xl p-3 min-h-[3rem]">
          {bridgeLines.length ? bridgeLines.join('\n') : 'nothing to list'}
        </pre>
      </div>

      <div>
        <p className="text-xs font-medium mb-1">On iap</p>
        <pre className="text-[11px] leading-relaxed whitespace-pre-wrap break-words bg-muted/40 rounded-xl p-3 min-h-[3rem]">
          {iapLines.length ? iapLines.join('\n') : 'nothing to list'}
        </pre>
      </div>
    </div>
  );
}