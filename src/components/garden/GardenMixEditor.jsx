import React from 'react';
import { DEFAULT_GARDEN_MIX, PLANT_TYPES, rebalanceMix } from '@/lib/garden';

// The member's own choice of garden: how their care points are shared between
// trees, shrubs, flowers and herbs. Moving one slider keeps the mix at 100%.
export default function GardenMixEditor({ mix, points = 0, onChange }) {
  const safe = mix || DEFAULT_GARDEN_MIX;
  return (
    <div className="mt-4 rounded-2xl border px-4 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-sm font-semibold">What you grow</h2>
        <button
          type="button"
          onClick={() => onChange(DEFAULT_GARDEN_MIX)}
          className="text-[11px] font-medium text-primary"
        >
          Reset
        </button>
      </div>
      <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
        Share your care points between the plants. The plot above follows this mix.
      </p>

      <div className="mt-3 space-y-2.5">
        {PLANT_TYPES.map((type) => (
          <div key={type.key}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium">{type.label}</span>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {safe[type.key] || 0}% · {Math.round(((points || 0) * (safe[type.key] || 0)) / 100)} pts
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={safe[type.key] || 0}
              onChange={(e) => onChange(rebalanceMix(safe, type.key, Number(e.target.value)))}
              aria-label={`${type.label} share of your care points`}
              className="w-full h-11 accent-primary cursor-pointer"
            />
          </div>
        ))}
      </div>

      <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
        One tree fills at 250 points, a shrub at 45, a flower at 12, an herb at 8.
      </p>
    </div>
  );
}