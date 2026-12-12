import React from 'react';
import { CARE_STAGES, DEFAULT_GARDEN_MIX, PLANT_TYPES } from '@/lib/garden';

// Spells out exactly what fills the garden: an act is one point, a moment kept
// is two, the member's mix decides which plants those points go to, and the
// last stage is a full canopy.
export default function GardenGrowthGuide({ points = 0, stage, mix = DEFAULT_GARDEN_MIX }) {
  const currentIndex = stage?.index ?? 0;
  const safe = mix || DEFAULT_GARDEN_MIX;
  return (
    <div className="mt-5 rounded-2xl border px-4 py-4">
      <h2 className="font-display text-sm font-semibold">How your garden grows</h2>
      <p className="text-xs text-muted-foreground leading-relaxed mt-1.5">
        Every act you finish adds one care point. Every moment you keep adds two, because it takes
        longer. Your mix decides which plants those points grow.
      </p>

      <ul className="mt-3 space-y-1.5">
        {CARE_STAGES.map((item, i) => {
          const reached = points >= item.min;
          const isCurrent = i === currentIndex;
          return (
            <li key={item.label} className="flex items-center gap-2">
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  reached ? 'bg-primary' : 'bg-muted-foreground/30'
                }`}
              />
              <span
                className={`flex-1 text-xs ${
                  isCurrent ? 'font-semibold text-foreground' : reached ? 'text-foreground/80' : 'text-muted-foreground'
                }`}
              >
                {item.label}
              </span>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {item.min === 0 ? 'start' : item.min}
              </span>
            </li>
          );
        })}
      </ul>

      <p className="text-[11px] text-muted-foreground leading-relaxed mt-3">
        Your share right now:{' '}
        {PLANT_TYPES.map((type) => `${safe[type.key] || 0}% ${type.label.toLowerCase()}`).join(' · ')}.
      </p>
      <p className="text-[11px] text-muted-foreground leading-relaxed mt-1.5">
        A tree fills at 250 points, a shrub at 45, a flower at 12 and an herb at 8. Nothing ever
        falls off the total: the garden only grows.
      </p>
    </div>
  );
}