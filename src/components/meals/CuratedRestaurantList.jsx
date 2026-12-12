import React from 'react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n/I18nContext';
import { MapPin, Utensils, Check } from 'lucide-react';

// The owner's own recommendations, read from their curated sheet. Rows carry
// dietary tags, and the host's dietary chips filter them here: a place has to
// suit every need that was picked, not just one of them.
export default function CuratedRestaurantList({ items = [], dietary = [], onPick }) {
  const { t } = useI18n();

  const shown = dietary.length
    ? items.filter((place) => dietary.every((tag) => (place.dietary || []).includes(tag)))
    : items;

  if (items.length === 0) return null;

  return (
    <div className="space-y-2">
      {dietary.length > 0 && (
        <p className="text-[11px] text-muted-foreground">
          {t('meal.curatedMatch', { count: shown.length, total: items.length })}
        </p>
      )}

      {shown.length === 0 && (
        <p className="text-sm text-muted-foreground">{t('meal.curatedNone')}</p>
      )}

      {shown.map((place, i) => (
        <div key={`${place.name}-${i}`} className="rounded-2xl border border-border bg-card p-3.5 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium leading-tight">{place.name}</p>
            {place.priceBand && (
              <span className="text-[10px] rounded-full bg-muted px-2 py-0.5 shrink-0">{place.priceBand}</span>
            )}
          </div>

          {place.address && (
            <p className="text-xs text-muted-foreground flex items-start gap-1.5">
              <MapPin size={13} className="mt-0.5 shrink-0" /> {place.address}
            </p>
          )}

          {(place.cuisine || place.area) && (
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Utensils size={13} /> {[place.cuisine, place.area].filter(Boolean).join(' · ')}
            </p>
          )}

          {(place.dietary || []).length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {place.dietary.map((tag) => {
                const needed = dietary.includes(tag);
                return (
                  <span
                    key={tag}
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      needed ? 'bg-primary/10 text-foreground' : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {needed && <Check size={10} />} {tag}
                  </span>
                );
              })}
            </div>
          )}

          {place.notes && <p className="text-xs leading-relaxed">{place.notes}</p>}

          <Button
            variant="outline"
            className="h-10 w-full mt-1"
            onClick={() => onPick?.(place)}
          >
            {t('meal.findUse')}
          </Button>
        </div>
      ))}
    </div>
  );
}