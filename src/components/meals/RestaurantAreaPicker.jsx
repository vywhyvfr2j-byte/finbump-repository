import React from 'react';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n/I18nContext';
import { Loader2, Navigation, Check, Lock } from 'lucide-react';

// Two ways to say where to look: the device's own location, or a ZIP code,
// city or area typed in. The browser permission prompt is only ever triggered
// by tapping the location option, so it follows a deliberate choice.
export default function RestaurantAreaPicker({ value, onChange, locating, error, onLocate }) {
  const { t } = useI18n();
  const set = (patch) => onChange({ ...value, ...patch });
  const usingCurrent = value.mode === 'current';
  const hasCoords = value.lat != null && value.lng != null;

  const useCurrentLocation = () => {
    set({ mode: 'current' });
    if (!hasCoords) onLocate?.();
  };

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{t('meal.findSearchFrom')}</p>

      <div className={`rounded-xl border  ${usingCurrent ? 'border-primary bg-primary/5' : 'border-border'}`}>
        <button
          type="button"
          aria-pressed={usingCurrent}
          onClick={useCurrentLocation}
          className="w-full flex items-center gap-2.5 px-3 min-h-[2.75rem] text-left"
        >
          <Navigation size={16} className="shrink-0 text-primary" />
          <span className="text-sm font-medium">{t('meal.findUseMyLocation')}</span>
        </button>
        {usingCurrent && (
          <div className="px-3 pb-3 text-xs flex items-center gap-1.5">
            {locating ? (
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Loader2 size={13} className="" /> {t('meal.findLocating')}
              </span>
            ) : hasCoords ? (
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Check size={13} className="text-success" /> {t('meal.findLocated')}
              </span>
            ) : error ? (
              <span className="text-destructive">{error}</span>
            ) : null}
          </div>
        )}
      </div>

      {/* Said where the choice is made, so nobody has to open the policy to
          find out what tapping the location option actually does. */}
      <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
        <Lock size={11} className="mt-0.5 shrink-0" />
        <span>{t('meal.findLocPrivacy')}</span>
      </p>

      <p className="text-center text-xs text-muted-foreground">{t('meal.findOr')}</p>

      <div>
        <label className="text-xs font-medium text-muted-foreground block mb-1.5" htmlFor="find-area-input">
          {t('meal.findZipCityArea')}
        </label>
        <Input
          id="find-area-input"
          value={value.area}
          onChange={(e) => set({ mode: 'area', area: e.target.value })}
          onFocus={() => set({ mode: 'area' })}
          placeholder={t('meal.findZipCityAreaPlaceholder')}
          className="h-11"
        />
      </div>
    </div>
  );
}