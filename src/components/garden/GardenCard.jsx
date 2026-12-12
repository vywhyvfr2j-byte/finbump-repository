import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import GardenPlot from '@/components/garden/GardenPlot';
import { useGarden } from '@/hooks/useGarden';
import { useKeepsake } from '@/lib/keepsakeStore';
import { DEFAULT_GARDEN_MIX, carePoints, normaliseMix, stageFor } from '@/lib/garden';

// The garden on Home: a small living strip that shows what the user's care has
// grown, and opens the full garden. It only ever adds to the picture.
export default function GardenCard() {
  const { acts, memories, ready } = useGarden();
  const { settings } = useKeepsake();
  if (!ready) return null;
  const points = carePoints(acts, memories);
  const mix = normaliseMix(settings?.gardenMix || DEFAULT_GARDEN_MIX);
  const { label } = stageFor(points);
  return (
    <div className="px-5 mt-3">
      <Link
        to="/garden"
        className="block rounded-2xl border overflow-hidden shadow-card ks-card-tint"
        aria-label="Open your care garden"
        title="Open your care garden"
      >
        <GardenPlot points={points} mix={mix} memories={memories} className="w-full h-[104px]" />
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-t border-border/60">
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold">Your care garden</p>
            <p className="text-[11px] text-muted-foreground truncate">
              {label} · {acts} act{acts === 1 ? '' : 's'} tended
            </p>
          </div>
          <ChevronRight size={16} className="shrink-0 text-muted-foreground" />
        </div>
      </Link>
    </div>
  );
}