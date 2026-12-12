import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useI18n } from '@/lib/i18n/I18nContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { MEAL_BUDGETS, MEAL_CUISINES, MEAL_DIETARY, MEAL_DISTANCES } from '@/lib/mealConstants';
import RestaurantAreaPicker from '@/components/meals/RestaurantAreaPicker';
import RestaurantMap from '@/components/meals/RestaurantMap';
import CuratedRestaurantList from '@/components/meals/CuratedRestaurantList';
import { Sparkles, MapPin, Utensils, Loader2, Star, List, Map as MapIcon } from 'lucide-react';

// Asks the AI where to eat: the host sets the search point (their own location,
// or a ZIP, city or area), picks a radius, then narrows by food type, price and
// dietary needs. Web search runs server-side, so every place named is real.
// Choosing one hands it back to the meal form to fill in.
const EMPTY_PLACE = { mode: 'area', area: '', lat: null, lng: null };

export default function FindRestaurantSheet({ open, onClose, defaults = {}, onPick }) {
  const { t } = useI18n();
  const [place, setPlace] = useState(EMPTY_PLACE);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');
  const [occasion, setOccasion] = useState('');
  const [partySize, setPartySize] = useState('4');
  const [cuisines, setCuisines] = useState([]);
  const [budget, setBudget] = useState('');
  const [distance, setDistance] = useState('10');
  const [dietary, setDietary] = useState([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [view, setView] = useState('list');
  const [curated, setCurated] = useState([]);

  // Each time it opens, start from whatever the meal form already knows — the
  // note included, so an ask like "outdoor dining" or "margaritas" written with
  // the meal shapes the search without being typed again here.
  useEffect(() => {
    if (!open) return;
    const preset = (defaults.area || '').trim();
    if (/^near me$/i.test(preset)) {
      setPlace({ ...EMPTY_PLACE, mode: 'current' });
    } else {
      setPlace({ ...EMPTY_PLACE, area: preset });
    }
    // The meal form can hold up to three food types in that one value.
    setCuisines(
      defaults.cuisine
        ? defaults.cuisine.split(',').map((c) => c.trim()).filter(Boolean).slice(0, 3)
        : [],
    );
    setBudget(defaults.budget || '');
    setDistance('10');
    setDietary([]);
    setNotes(defaults.notes || '');
    setLocating(false);
    setLocError('');
    setError('');
    setResult(null);
    setView('list');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // The owner's own curated list, kept in the app and filtered by the dietary
  // chips further down. An empty list simply leaves the section out, so nothing
  // here can get in the way of the search itself.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    base44.entities.CuratedRestaurant.list('-created_date', 200)
      .then((data) => {
        if (!cancelled) setCurated(Array.isArray(data) ? data : data?.items || []);
      })
      .catch(() => {
        if (!cancelled) setCurated([]);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  const toggleCuisine = (c) => {
    setCuisines((prev) => {
      if (prev.includes(c)) return prev.filter((x) => x !== c);
      return prev.length >= 3 ? prev : [...prev, c];
    });
  };

  const toggleDietary = (d) => {
    setDietary((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocError(t('meal.findLocDenied'));
      return;
    }
    setLocating(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setPlace((p) => ({ ...p, lat: pos.coords.latitude, lng: pos.coords.longitude }));
      },
      () => {
        setLocating(false);
        setLocError(t('meal.findLocDenied'));
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  const hasPoint =
    place.mode === 'current'
      ? place.lat != null && place.lng != null
      : !!place.area.trim();

  const search = async () => {
    if (!hasPoint) {
      setError(t('meal.findNeedWhere'));
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await base44.functions.invoke('suggest-restaurants', {
        area: place.mode === 'current' ? '' : place.area.trim(),
        lat: place.mode === 'current' ? place.lat : null,
        lng: place.mode === 'current' ? place.lng : null,
        distanceMiles: distance ? Number(distance) : 0,
        occasion: occasion.trim(),
        partySize: Number(partySize) || 0,
        cuisines,
        budget,
        dietary,
        notes: notes.trim(),
      });
      const data = res?.data || {};
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || t('meal.findFailed'));
    } finally {
      setLoading(false);
    }
  };

  const options = result?.options || [];
  const hasMapData = options.some((o) => Number.isFinite(Number(o.lat)) && Number.isFinite(Number(o.lng)));

  return (
    <Sheet open={open} onOpenChange={(v) => { if (!v) onClose?.(); }}>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 text-left">
            <Sparkles size={17} /> {t('meal.findTitle')}
          </SheetTitle>
          <SheetDescription className="text-left">{t('meal.findDesc')}</SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-3">
          <RestaurantAreaPicker
            value={place}
            onChange={setPlace}
            locating={locating}
            error={locError}
            onLocate={requestLocation}
          />

          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1.5">{t('meal.findRadius')}</p>
            <div className="flex flex-wrap gap-1.5">
              {MEAL_DISTANCES.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={distance === String(m)}
                  onClick={() => setDistance(String(m))}
                  className={`px-3 h-8 rounded-full border text-xs  ${
                    distance === String(m) ? 'border-primary bg-primary/10 font-medium' : 'border-border text-muted-foreground'
                  }`}
                >
                  {t('meal.findMilesOption', { miles: m })}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1.5" htmlFor="find-occasion">
              {t('meal.findOccasion')}
            </label>
            <Input
              id="find-occasion"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              placeholder={t('meal.findOccasionPlaceholder')}
              className="h-11"
            />
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs font-medium text-muted-foreground block mb-1.5" htmlFor="find-party">
                {t('meal.findPartySize')}
              </label>
              <Input
                id="find-party"
                type="number"
                min="1"
                max="30"
                value={partySize}
                onChange={(e) => setPartySize(e.target.value)}
                className="h-11"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs font-medium text-muted-foreground block mb-1.5" htmlFor="find-budget">
                {t('meal.budgetLabel')}
              </label>
              <ResponsiveSelect
                value={budget}
                onValueChange={setBudget}
                options={MEAL_BUDGETS.map((b) => ({ value: b, label: b }))}
                placeholder={t('meal.pickOne')}
                ariaLabel={t('meal.budgetLabel')}
                id="find-budget"
                className="h-11"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1.5">{t('meal.findCuisineLabel')}</p>
            <div className="flex flex-wrap gap-1.5">
              {MEAL_CUISINES.slice(0, 12).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={cuisines.includes(c)}
                  onClick={() => toggleCuisine(c)}
                  className={`px-3 h-8 rounded-full border text-xs  ${
                    cuisines.includes(c) ? 'border-primary bg-primary/10 font-medium' : 'border-border text-muted-foreground'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1.5">{t('meal.findDietary')}</p>
            <div className="flex flex-wrap gap-1.5">
              {MEAL_DIETARY.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={dietary.includes(d)}
                  onClick={() => toggleDietary(d)}
                  className={`px-3 h-8 rounded-full border text-xs  ${
                    dietary.includes(d) ? 'border-primary bg-primary/10 font-medium' : 'border-border text-muted-foreground'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1.5" htmlFor="find-notes">
              {t('meal.findNotes')}
            </label>
            <Textarea
              id="find-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('meal.findNotesPlaceholder')}
              className="min-h-[64px]"
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button onClick={search} disabled={loading} className="h-11 w-full">
            {loading ? (
              <>
                <Loader2 size={16} className="" /> {t('meal.findSearching')}
              </>
            ) : (
              t('meal.findSearch')
            )}
          </Button>
        </div>

        {curated.length > 0 && (
          <div className="mt-5 space-y-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {t('meal.curatedTitle')}
            </p>
            <CuratedRestaurantList
              items={curated}
              dietary={dietary}
              onPick={(place) => { onPick?.(place); onClose?.(); }}
            />
          </div>
        )}

        {result && (
          <div className="mt-5 space-y-3 pb-6">
            {result.summary && <p className="text-xs text-muted-foreground">{result.summary}</p>}
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t('meal.findOptions')}
              </p>
              {hasMapData && options.length > 0 && (
                <div className="flex rounded-full border border-border p-0.5 shrink-0">
                  <button
                    type="button"
                    aria-pressed={view === 'list'}
                    onClick={() => setView('list')}
                    className={`flex items-center gap-1 px-2.5 h-7 rounded-full text-xs  ${
                      view === 'list' ? 'bg-primary text-primary-foreground font-medium' : 'text-muted-foreground'
                    }`}
                  >
                    <List size={13} /> {t('meal.viewList')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={view === 'map'}
                    onClick={() => setView('map')}
                    className={`flex items-center gap-1 px-2.5 h-7 rounded-full text-xs  ${
                      view === 'map' ? 'bg-primary text-primary-foreground font-medium' : 'text-muted-foreground'
                    }`}
                  >
                    <MapIcon size={13} /> {t('meal.viewMap')}
                  </button>
                </div>
              )}
            </div>

            {options.length === 0 && (
              <p className="text-sm text-muted-foreground">{t('meal.findFailed')}</p>
            )}

            {view === 'map' && hasMapData && (
              <RestaurantMap center={result.center} options={options} />
            )}

            {view === 'list' && options.map((o, i) => (
              <div key={`${o.name}-${i}`} className="rounded-2xl border border-border bg-card p-3.5 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium leading-tight">{o.name}</p>
                  {o.priceBand && (
                    <span className="text-[10px] rounded-full bg-muted px-2 py-0.5 shrink-0">{o.priceBand}</span>
                  )}
                </div>
                {o.address && (
                  <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <MapPin size={13} className="mt-0.5 shrink-0" /> {o.address}
                  </p>
                )}
                {(o.cuisine || o.area || o.distance) && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Utensils size={13} /> {[o.cuisine, o.area, o.distance].filter(Boolean).join(' · ')}
                  </p>
                )}
                {/* The ratings the host checks a place against, so an option is
                    judged on how it is actually rated, not just on the pitch. */}
                {(o.yelpRating || o.googleRating) && (
                  <div className="flex flex-wrap gap-1.5">
                    {o.yelpRating && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium">
                        <Star size={10} /> {t('meal.ratingYelp')} {o.yelpRating}
                      </span>
                    )}
                    {o.googleRating && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium">
                        <Star size={10} /> {t('meal.ratingGoogle')} {o.googleRating}
                      </span>
                    )}
                  </div>
                )}
                {o.why && <p className="text-xs leading-relaxed">{o.why}</p>}
                {o.goodFor && <p className="text-[11px] text-muted-foreground">{o.goodFor}</p>}
                {o.reserveTip && <p className="text-[11px] text-muted-foreground">{o.reserveTip}</p>}
                <Button
                  variant="outline"
                  className="h-10 w-full mt-1"
                  onClick={() => { onPick?.(o); onClose?.(); }}
                >
                  {t('meal.findUse')}
                </Button>
              </div>
            ))}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}