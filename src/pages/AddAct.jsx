import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useKeepsake } from '@/lib/keepsakeStore';
import TopNav from '@/components/TopNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { ACT_TAGS, DEFAULT_TAG, ACT_CATEGORIES } from '@/lib/actTags';
import { sortPeopleForPicker, defaultPersonId, personFullName } from '@/lib/peopleConstants';
import { useI18n } from '@/lib/i18n/I18nContext';
import { useConfirm } from '@/components/ui/confirm-dialog';
import { Heart, Users, Sparkles, CalendarClock, HeartHandshake } from 'lucide-react';
import { emojiForAct } from '@/lib/actEmoji';

const CATEGORY_UNIT = { daily: 'days', weekly: 'weeks', monthly: 'months', special: 'days' };
// Ideas to start an act from — picked from one dropdown so the form stays short.
const ACT_IDEAS = [
  { name: 'Write a handwritten note recalling a favorite memory.', emoji: '✉️' },
  { name: 'Remember their coffee order and surprise them.', emoji: '☕' },
  { name: "Call just to say you're thinking of them.", emoji: '📞' },
  { name: "Bring soup when they're feeling sick.", emoji: '🍲' },
  { name: 'Frame a photo of you two together.', emoji: '🖼️' },
  { name: 'Ask about something they mentioned last week.', emoji: '💭' },
  { name: 'Make their favorite childhood meal.', emoji: '🥘' },
  { name: 'Leave an encouraging note somewhere unexpected.', emoji: '📝' },
  { name: 'Remember a hard anniversary and check in.', emoji: '🤍' },
  { name: 'Make a playlist of songs that remind you of them.', emoji: '🎵' },
  { name: 'Offer to babysit so they can rest.', emoji: '🧸' },
  { name: 'Send a voice memo saying what you admire.', emoji: '🎙️' },
  { name: 'Return a borrowed item with a small thank-you.', emoji: '🎁' },
  { name: 'Tell them specifically why they matter to you.', emoji: '💛' },
  { name: 'Mail a postcard for no reason at all.', emoji: '📮' },
  { name: 'Help with a dreaded chore, side by side.', emoji: '🧹' },
  { name: 'Save them the last piece of dessert.', emoji: '🍰' },
  { name: 'Bookmark a book with a personal inscription.', emoji: '📚' },
  { name: 'Text "proud of you" after a big moment.', emoji: '🎉' },
  { name: 'Learn how to pronounce their name properly.', emoji: '🗣️' },
  { name: 'Sit with them quietly during a loss.', emoji: '🕯️' },
  { name: 'Plant a flower in their honor.', emoji: '🌷' },
  { name: 'Bake something using a family recipe.', emoji: '🥧' },
  { name: "Drive them to an appointment they're nervous about.", emoji: '🚗' },
  { name: 'Write down a story they told you.', emoji: '🖊️' },
  { name: 'Celebrate a small win they barely mentioned.', emoji: '🎊' },
  { name: 'Bring a warm blanket on a chilly evening.', emoji: '🧣' },
  { name: 'Send a photo of something that made you think of them.', emoji: '📷' },
  { name: 'Listen fully, without fixing or advising.', emoji: '👂' },
  { name: 'Thank them for something they did years ago.', emoji: '🤲' },
];

export default function AddAct() {
  const { addCustomAct, addCustomActs, updateAct, deleteAct, people, acts } = useKeepsake();
  const navigate = useNavigate();
  const { confirm, confirmDialog } = useConfirm();
  const { t } = useI18n();
  const searchParams = new URLSearchParams(window.location.search);
  const editId = searchParams.get('editId');
  const editingAct = editId ? acts.find((a) => a.id === editId) : null;
  // Home's "nothing matches this filter" prompt links here with the filter it was
  // showing, so the new act starts on that person or category.
  const presetPersonId = editId ? null : searchParams.get('personId');
  const presetCategory = editId ? null : searchParams.get('category');

  const [name, setName] = useState(editingAct?.name || '');
  const initialInterval = (() => {
    const d = editingAct?.intervalDays;
    const tagUnit = CATEGORY_UNIT[editingAct?.tag] || 'days';
    if (!d) return { value: '7', unit: tagUnit };
    if (tagUnit === 'weeks') return { value: String(Math.round(d / 7)), unit: 'weeks' };
    if (tagUnit === 'months') return { value: String(Math.round(d / 30)), unit: 'months' };
    return { value: String(d), unit: 'days' };
  })();
  const [intervalValue, setIntervalValue] = useState(initialInterval.value);
  const [unit, setUnit] = useState(initialInterval.unit);
  // A new act starts on the partner/spouse when there is one — most acts are
  // for them — otherwise on the first person in the list.
  const [personValue, setPersonValue] = useState(
    editingAct?.personId ||
      presetPersonId ||
      defaultPersonId(people) ||
      (editingAct?.person ? '__other__' : '')
  );
  // A name typed in for someone who is not one of the saved connections.
  const [customPersonName, setCustomPersonName] = useState(
    editingAct?.personId ? '' : (editingAct?.person || '')
  );
  const [tag, setTag] = useState(editingAct?.tag || DEFAULT_TAG);
  const [category, setCategory] = useState(
    editingAct?.category ||
      (ACT_CATEGORIES.some((c) => c.key === presetCategory) ? presetCategory : 'act')
  );
  const [scheduledDate, setScheduledDate] = useState(
    editingAct?.nextDue ? editingAct.nextDue.slice(0, 10) : ''
  );
  const [firstDate, setFirstDate] = useState(
    editingAct?.nextDue && editingAct.tag !== 'special' ? editingAct.nextDue.slice(0, 10) : ''
  );

  const handleSave = () => {
    if (!name.trim()) return;
    const isOther = personValue === '__other__';
    const otherName = customPersonName.trim();
    if (isOther && !otherName) return;
    const rawInterval = Number(intervalValue) || 1;
    const intervalDays = unit === 'weeks' ? rawInterval * 7 : unit === 'months' ? rawInterval * 30 : rawInterval;
    const isSpecial = tag === 'special';
    const buildPatch = (pid) => {
      const matchedPerson = people.find((p) => p.id === pid);
      const baseNextDue = firstDate
        ? new Date(firstDate + 'T09:00:00').toISOString()
        : new Date().toISOString();
      return {
        name: name.trim(),
        intervalDays: isSpecial ? 0 : intervalDays,
        emoji: emojiForAct(name),
        person: pid ? (matchedPerson?.name || '') : otherName,
        personId: pid,
        tag,
        category,
        ...(isSpecial ? {
          repeat: false,
          nextDue: scheduledDate
            ? new Date(scheduledDate + 'T09:00:00').toISOString()
            : new Date().toISOString(),
        } : {
          nextDue: baseNextDue,
        }),
      };
    };
    const pid = personValue === '__other__' ? '' : (personValue || '');
    if (editingAct) {
      updateAct(editingAct.id, buildPatch(pid));
    } else {
      addCustomActs([buildPatch(pid)]);
    }
    navigate('/acts');
  };

  const handleDelete = async () => {
    if (!editingAct) return;
    const answer = await confirm({
      title: t('acts.edit.confirmRemove', { name: editingAct.name }),
      confirmLabel: t('common.remove'),
    });
    if (!answer) return;
    deleteAct(editingAct.id);
    navigate('/acts');
  };

  return (
    <div className="min-h-[100dvh] bg-background max-w-[440px] mx-auto pb-[calc(5.5rem_+_env(safe-area-inset-bottom))]">
      <TopNav title={editingAct ? t('acts.edit.title') : t('addAct.title')} subtitle={editingAct ? t('acts.edit.title') : t('addAct.subtitle')} back backTo="/acts" />

      <div className="px-5 mt-2 space-y-4">
        {!editingAct && (
          <div className="rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 via-accent/15 to-secondary/15 p-4 flex items-center gap-3">
            <span className="shrink-0 w-11 h-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-card">
              <HeartHandshake size={22} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold leading-tight">A small act, made real</p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
                Who it's for, what you'll do, and how often — the rest is remembering.
              </p>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-accent/40 bg-accent/10 p-4 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <span className="shrink-0 w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center shadow-card">
              <Heart size={16} className="text-primary" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="font-heading text-sm font-semibold leading-tight">{t('addAct.whatKind')}</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">Used to filter your list by type.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {ACT_CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setCategory(c.key)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5  ${
                  category === c.key ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
                }`}
              >
                <span>{c.emoji}</span>
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-secondary/40 bg-secondary/15 p-4 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <span className="shrink-0 w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center shadow-card">
              <Users size={16} className="text-primary" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="font-heading text-sm font-semibold leading-tight">{t('addAct.whoFor')}</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">A saved connection, or anyone else by name.</p>
            </div>
          </div>
          <ResponsiveSelect
            value={personValue}
            onValueChange={setPersonValue}
            options={[
              ...sortPeopleForPicker(people).map((p) => ({ value: p.id, label: personFullName(p) })),
              { value: '__other__', label: 'Someone else…' },
            ]}
            placeholder="Choose a person"
            ariaLabel="Choose a person"
            className="h-12"
          />
          {personValue === '__other__' && (
            <Input
              value={customPersonName}
              onChange={(e) => setCustomPersonName(e.target.value)}
              placeholder="Their name"
              className="h-12"
              autoFocus
            />
          )}
          {people.length === 0 && personValue !== '__other__' && (
            <p className="text-[11px] text-muted-foreground/80 mt-1.5">
              Add people from the People page to assign acts to specific individuals.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-primary/30 bg-primary/10 p-4 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <span className="shrink-0 w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center shadow-card">
              <Sparkles size={16} className="text-primary" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="font-heading text-sm font-semibold leading-tight">{t('addAct.name')}</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">Pick an idea below, or write your own.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="shrink-0 w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center text-xl shadow-card"
              aria-hidden="true"
            >
              {emojiForAct(name)}
            </span>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('addAct.namePlaceholder')}
              className="h-12"
              autoFocus
            />
          </div>
          <p className="text-[11px] text-muted-foreground">The icon is picked for you from what you write.</p>
          {!editingAct && (
            <div className="mt-2.5">
              <p className="text-[11px] text-muted-foreground mb-1.5">{t('addAct.quickIdeas')}</p>
              <ResponsiveSelect
                value={ACT_IDEAS.some((i) => i.name === name) ? name : ''}
                onValueChange={(picked) => {
                  const idea = ACT_IDEAS.find((i) => i.name === picked);
                  if (!idea) return;
                  setName(idea.name);
                }}
                options={ACT_IDEAS.map((idea) => ({
                  value: idea.name,
                  label: `${idea.emoji} ${idea.name}`,
                }))}
                placeholder="Pick an act of kindness (optional)"
                ariaLabel="Pick an act of kindness"
                className="h-12"
              />
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-muted/60 p-4 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <span className="shrink-0 w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center shadow-card">
              <CalendarClock size={16} className="text-primary" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="font-heading text-sm font-semibold leading-tight">{t('addAct.howOften')}</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">Sets the reminder cadence and list grouping.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {ACT_TAGS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setTag(t.key);
                  setUnit(CATEGORY_UNIT[t.key]);
                  setIntervalValue('1');
                }}
                className={`px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5  ${
                  tag === t.key ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />
                {t.label}
              </button>
            ))}
          </div>
          {tag !== 'special' ? (
            <div className="flex gap-2 mt-2.5">
              <Input
                type="number"
                min="1"
                value={intervalValue}
                onChange={(e) => setIntervalValue(e.target.value)}
                className="h-12 flex-1"
              />
              <div className="flex items-center px-3 h-12 bg-secondary rounded-md text-sm font-medium capitalize text-muted-foreground">
                {unit}
              </div>
            </div>
          ) : (
            <>
              <p className="text-xs text-primary/80 mt-2.5 font-medium">{t('addAct.oneTimeHint')}</p>
              <div className="mt-2.5">
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{t('addAct.date')}</label>
                <Input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="h-12"
                />
                <p className="text-[11px] text-muted-foreground/80 mt-1.5">e.g. a concert, appointment, or special outing.</p>
              </div>
            </>
          )}
          {tag !== 'special' && (() => {
            const n = Number(intervalValue);
            if (!n || n < 1) return null;
            const text = n === 1
              ? `Reminds you every ${unit === 'days' ? 'day' : unit === 'weeks' ? 'week' : 'month'}`
              : `Reminds you every ${n} ${unit}`;
            return <p className="text-xs text-primary/80 mt-1.5 font-medium">{text}</p>;
          })()}
          {tag !== 'special' && (
            <div className="mt-2.5">
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Date of first event (optional)</label>
              <Input
                type="date"
                value={firstDate}
                onChange={(e) => setFirstDate(e.target.value)}
                className="h-12"
              />
              <p className="text-[11px] text-muted-foreground/80 mt-1.5">Start the reminder cycle from this date instead of today.</p>
            </div>
          )}
        </div>

        <Button
          onClick={handleSave}
          disabled={!name.trim() || (personValue === '__other__' && !customPersonName.trim())}
          className="w-full h-12 rounded-2xl mt-2 ks-brand-gradient text-primary-foreground shadow-card"
        >
          {editingAct ? t('addAct.saveChanges') : t('addAct.save')}
        </Button>

        {editingAct && (
          <Button onClick={handleDelete} variant="outline" className="w-full h-12 rounded-2xl text-destructive">
            {t('acts.edit.removeAct')}
          </Button>
        )}
      </div>
      {confirmDialog}
    </div>
  );
}