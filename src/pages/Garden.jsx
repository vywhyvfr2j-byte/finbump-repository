import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import TopNav from '@/components/TopNav';
import GardenPlot from '@/components/garden/GardenPlot';
import GardenGrowthGuide from '@/components/garden/GardenGrowthGuide';
import GardenMixEditor from '@/components/garden/GardenMixEditor';
import { useGarden } from '@/hooks/useGarden';
import { useKeepsake } from '@/lib/keepsakeStore';
import { DEFAULT_GARDEN_MIX, carePoints, normaliseMix, stageFor } from '@/lib/garden';

// The full garden: what the care recorded so far has grown, who it was for, and
// the one rule that makes it safe to open on a hard day — nothing wilts here.
export default function Garden() {
  const { acts, memories, plants, ready } = useGarden({ detailed: true });
  const { settings, updateSettings } = useKeepsake();
  const mix = normaliseMix(settings?.gardenMix || DEFAULT_GARDEN_MIX);
  const points = carePoints(acts, memories);
  const stage = stageFor(points);
  const remaining = stage.nextAt == null ? 0 : Math.max(0, stage.nextAt - points);

  return (
    <div className="min-h-[100dvh] bg-background max-w-[440px] mx-auto pb-[calc(5.5rem_+_env(safe-area-inset-bottom))]">
      <TopNav title="Care Garden" subtitle="What your care has grown" back />

      <div className="px-5 mt-2">
        <div className="rounded-2xl border overflow-hidden shadow-card ks-card-tint">
          <GardenPlot points={points} mix={mix} memories={memories} className="w-full h-[190px]" />
          <div className="px-4 py-3 border-t border-border/60">
            <p className="font-display text-base font-semibold">{stage.label}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {ready
                ? `${acts} act${acts === 1 ? '' : 's'} tended · ${memories} moment${memories === 1 ? '' : 's'} kept`
                : 'Counting what you have grown…'}
            </p>
            {ready && remaining > 0 && (
              <p className="text-xs text-primary mt-1">{remaining} more to grow further</p>
            )}
          </div>
        </div>

        <GardenMixEditor
          mix={mix}
          points={points}
          onChange={(next) => updateSettings({ gardenMix: next })}
        />

        <p className="text-xs text-muted-foreground leading-relaxed mt-4">
          Nothing here ever wilts. Every act you finish and every moment you keep only adds to it.
        </p>

        <GardenGrowthGuide points={points} stage={stage} mix={mix} />

        {plants.length > 0 ? (
          <div className="mt-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-1 mb-2">
              Who you are tending
            </h2>
            <div className="rounded-2xl border divide-y divide-border/60 overflow-hidden">
              {plants.map((plant) => (
                <Link
                  key={plant.id || plant.name}
                  to={plant.id ? `/people?person=${encodeURIComponent(plant.id)}` : '/people'}
                  className="flex items-center gap-3 px-4 py-3 min-h-[56px]"
                >
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-medium truncate">{plant.name}</span>
                    <span className="block text-[11px] text-muted-foreground">
                      {stageFor(plant.count).label} · {plant.count} act{plant.count === 1 ? '' : 's'}
                    </span>
                  </span>
                  <ChevronRight size={16} className="shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border px-4 py-4">
            <p className="text-sm leading-relaxed">
              Acts you record for someone in your connections are counted here too, so the garden
              grows from every bit of care, whoever it was for.
            </p>
            <Link to="/people" className="inline-flex items-center gap-1 mt-2 text-sm font-medium text-primary">
              Open connections <ChevronRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}