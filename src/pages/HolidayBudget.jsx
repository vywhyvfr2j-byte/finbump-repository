import React, { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useKeepsake } from '@/lib/keepsakeStore';
import TopNav from '@/components/TopNav';
import PageSkeleton from '@/components/PageSkeleton';
import BudgetSummaryCard from '@/components/budgets/BudgetSummaryCard';
import BudgetPeoplePicker from '@/components/budgets/BudgetPeoplePicker';
import BudgetCustomPeople from '@/components/budgets/BudgetCustomPeople';
import BudgetPersonCard from '@/components/budgets/BudgetPersonCard';
import { sortPeopleForPicker } from '@/lib/peopleConstants';

// The holiday gift lines are kept on the gift tracker's Holiday occasion, so a
// gift bought there counts here without being entered twice.
const GIFT_OCCASION = 'Holiday';
const YEAR = new Date().getFullYear();
// A typed-in name is kept with its own key, so two people who share a name stay
// separate and their gift lines never mix.
const CUSTOM_PREFIX = 'custom:';
const isCustom = (entry) => String(entry.personId || '').startsWith(CUSTOM_PREFIX);

const priceOf = (g) => Number(g.actualCost ?? g.budget) || 0;

// The holiday budget: who is in it, what is set aside for each person and for
// the whole holiday, and the gift lines that make up the expected spend. Lines
// are ordinary gift ideas, so a gift bought on the gift tracker counts here
// without being entered twice. Open to every member, whatever their tradition.
export default function HolidayBudget() {
  const { people, giftIdeas, addGiftIdea, updateGiftIdea, deleteGiftIdea } = useKeepsake();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    base44.entities.HolidayBudget.filter({ holiday: GIFT_OCCASION, year: YEAR }, { sort: '-created_date', limit: 1 })
      .then((page) => {
        const existing = page?.items?.[0];
        if (existing) return existing;
        return base44.entities.HolidayBudget.create({
          holiday: GIFT_OCCASION,
          year: YEAR,
          totalBudget: null,
          people: [],
        });
      })
      .then((rec) => {
        if (!cancelled && rec) setRecord(rec);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const save = (patch) => {
    if (!record) return;
    setRecord((r) => ({ ...r, ...patch }));
    base44.entities.HolidayBudget.update(record.id, patch);
  };

  const included = record?.people || [];

  // Connections keep the order they are picked in elsewhere in the app; names the
  // member typed in follow them, in the order they were added.
  const orderedIncluded = useMemo(() => {
    const order = sortPeopleForPicker(people).map((p) => String(p.id));
    const connections = included
      .filter((entry) => !isCustom(entry))
      .sort((a, b) => order.indexOf(String(a.personId)) - order.indexOf(String(b.personId)));
    return [...connections, ...included.filter(isCustom)];
  }, [included, people]);

  // Which gifts belong to this holiday: the ones saved with the Holiday
  // occasion, plus any gift already bought that never got an occasion at all
  // (gifts added from the tracker's category tiles carry none) — otherwise a
  // purchase would never reach the holiday total. A gift saved for a different
  // occasion, such as a birthday, stays out of it.
  const isHolidayLine = (g) =>
    g.occasion === GIFT_OCCASION || (!g.occasion && (g.purchased || g.gifted));

  // A line belongs to a person by id; the name is only a fallback for gifts
  // saved before personId was tracked. A gift already bought or given in an
  // earlier year belongs to that year's budget, not this one.
  const linesFor = (entry) =>
    giftIdeas.filter((g) => {
      if (!isHolidayLine(g)) return false;
      const stamp = g.giftedAt || g.purchasedAt;
      if (stamp && new Date(stamp).getFullYear() !== YEAR) return false;
      if (g.personId) return String(g.personId) === String(entry.personId);
      return (g.person || '') === entry.name;
    });

  // Saved gifts offered for a one-tap add: everything for this person that is
  // not already part of the holiday list above.
  const savedFor = (entry) =>
    giftIdeas.filter((g) => {
      if (isHolidayLine(g)) return false;
      if (g.personId) return String(g.personId) === String(entry.personId);
      return (g.person || '') === entry.name;
    });

  const allLines = orderedIncluded.flatMap((entry) => linesFor(entry));
  // What is set aside for a person is their expected spend, so the total moves
  // as soon as an amount is typed. Their gift lines speak for them instead when
  // no amount is set, and a line worth more than the amount is never hidden.
  const expected = orderedIncluded.reduce((sum, entry) => {
    const lines = linesFor(entry).reduce((s, g) => s + priceOf(g), 0);
    return sum + Math.max(Number(entry.budget) || 0, lines);
  }, 0);
  const spent = allLines.filter((g) => g.purchased || g.gifted).reduce((sum, g) => sum + priceOf(g), 0);

  const togglePerson = (person, on) => {
    const next = on
      ? [...included, { personId: person.id, name: person.name, budget: null }]
      : included.filter((p) => String(p.personId) !== String(person.id));
    save({ people: next });
  };

  // Someone who isn't a connection still joins the budget with their own key,
  // amount and gift list.
  const addCustomPerson = (name) => {
    save({
      people: [...included, { personId: `${CUSTOM_PREFIX}${Date.now()}`, name, budget: null }],
    });
  };

  const removePerson = (entry) => {
    save({ people: included.filter((p) => String(p.personId) !== String(entry.personId)) });
  };

  const setPersonBudget = (person, value) => {
    // A connection arrives with its Person id, a typed-in name with its own
    // budget key.
    const key = String(person.personId || person.id);
    save({
      people: included.map((p) => (String(p.personId) === key ? { ...p, budget: value } : p)),
    });
  };

  const addLine = (entry, { title, amount, link }) => {
    addGiftIdea({
      title,
      link: link || '',
      occasion: GIFT_OCCASION,
      category: 'Other',
      person: entry.name,
      personId: entry.personId,
      budget: amount,
      purchased: false,
    });
  };

  // A gift already saved on the tracker joins this budget instead of being
  // entered a second time.
  const useSaved = (gift) => updateGiftIdea(gift.id, { occasion: GIFT_OCCASION });

  const toggleBought = (g) => {
    const bought = !(g.purchased || g.gifted);
    updateGiftIdea(g.id, {
      purchased: bought,
      purchasedAt: bought ? new Date().toISOString() : null,
      actualCost: bought && g.actualCost == null ? g.budget ?? null : g.actualCost,
    });
  };

  const setAmount = (g, value) => {
    const amount = value === '' ? null : Number(value);
    updateGiftIdea(g.id, g.purchased || g.gifted ? { actualCost: amount } : { budget: amount });
  };

  if (loading) return <PageSkeleton />;

  return (
    <div className="min-h-[100dvh] bg-background max-w-[440px] sm:max-w-[600px] lg:max-w-[680px] mx-auto pb-[calc(5.5rem_+_env(safe-area-inset-bottom))]">
      <TopNav title="Holiday Budget" subtitle={String(YEAR)} back />

      <div className="px-5 mt-2 space-y-4">
        {!record ? (
          <p className="text-sm text-muted-foreground py-8 text-center">
            This budget couldn&apos;t be opened. Please try again in a moment.
          </p>
        ) : (
          <>
            <BudgetSummaryCard
              totalBudget={record.totalBudget ?? null}
              expected={expected}
              spent={spent}
              includedCount={orderedIncluded.length}
              onTotalBudget={(value) => save({ totalBudget: value })}
            />

            <p className="text-xs text-muted-foreground leading-relaxed px-1">
              Gifts you buy on the gift tracker count here automatically, and a gift you already saved can be
              added in one tap. Anything else, type it in.
            </p>

            <BudgetPeoplePicker
              people={people}
              included={included}
              onToggle={togglePerson}
              onBudget={setPersonBudget}
            />

            <BudgetCustomPeople
              entries={included.filter(isCustom)}
              onAdd={addCustomPerson}
              onBudget={setPersonBudget}
              onRemove={removePerson}
            />

            {orderedIncluded.map((entry) => (
              <BudgetPersonCard
                key={entry.personId}
                entry={entry}
                lines={linesFor(entry)}
                savedGifts={savedFor(entry)}
                onAddLine={addLine}
                onUseSaved={useSaved}
                onToggleBought={toggleBought}
                onSetAmount={setAmount}
                onDeleteLine={(g) => deleteGiftIdea(g.id)}
              />
            ))}

            {orderedIncluded.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-2">
                Turn on someone above to start their gift list.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}