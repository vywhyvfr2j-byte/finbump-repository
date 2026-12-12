import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { X, Loader2 } from 'lucide-react';
import QuickLogActs from '@/components/people/QuickLogActs';
import ScheduleAdder from '@/components/people/ScheduleAdder';
import ScheduleList from '@/components/people/ScheduleList';
import PersonGiftsInline from '@/components/people/PersonGiftsInline';
import PersonBudgetInline from '@/components/people/PersonBudgetInline';
import PartnerRelatedEntries from '@/components/profile/PartnerRelatedEntries';
import MonthlySupportSummary from '@/components/profile/MonthlySupportSummary';
import CompletedActs from '@/components/profile/CompletedActs';
import PersonHistoryLog from '@/components/people/PersonHistoryLog';

const DETAIL_CATEGORIES = ['Favorite Color', 'Favorite Flower', 'Music Preference', 'Love Language', 'Other'];

function Field({ label, children }) {
  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{label}</label>
      {children}
    </div>
  );
}

const AREAS = [
  { value: 'personal', label: 'Profile items' },
  { value: 'memories', label: 'Memories & History' },
  { value: 'gifts', label: 'Gift Ideas' },
  { value: 'budget', label: 'Budget' },
  { value: 'care', label: 'Care & Prayer' },
];

// Dropdown of main areas for the partner profile. Personal Details and
// Memories & History render inline; Gift Ideas and Budget navigate to the
// gift tracker; Care & Prayer navigates to the existing Prayer page.
//
// Every field here edits the draft directly and the page saves that draft a
// moment after typing stops — there is no edit mode and no Save button, and
// the fields stay editable so anything can be changed again later.
export default function PartnerAreaDropdown({ saving = false, saved = false, draft, setDraft, partnerPersonId, partnerPerson, initialActName = '' }) {
  const navigate = useNavigate();
  const [area, setArea] = useState('personal');
  const [newDetailCategory, setNewDetailCategory] = useState('Favorite Color');
  const [newDetailCustomLabel, setNewDetailCustomLabel] = useState('');
  const [newDetailValue, setNewDetailValue] = useState('');
  const [newLike, setNewLike] = useState('');

  const set = (key) => (e) => setDraft((d) => ({ ...d, [key]: e.target.value }));

  const handleSelect = (value) => {
    if (value === 'care') {
      navigate('/prayer');
      return;
    }
    setArea(value);
  };

  // Likes and additional info are part of the same draft, so the page's
  // auto-save writes them to the partner's contact record with everything else.
  const saveLikes = (likes) => setDraft((d) => ({ ...d, likes: likes.filter(Boolean) }));
  const saveDetails = (details) => setDraft((d) => ({ ...d, details }));

  // A whole phrase is a valid answer ("long walks on the beach"), so only line
  // breaks are collapsed into spaces — every word is kept as typed.
  const tidy = (v) => v.replace(/\s+/g, ' ').trim();

  const addLike = () => {
    const v = tidy(newLike);
    if (!v) return;
    saveLikes([...(draft.likes || []), v]);
    setNewLike('');
  };
  const removeLike = (i) => saveLikes((draft.likes || []).filter((_, idx) => idx !== i));

  const addDetail = () => {
    const value = tidy(newDetailValue);
    if (!value) return;
    const label = newDetailCategory === 'Other' ? tidy(newDetailCustomLabel) || 'Other' : newDetailCategory;
    const detail = { id: 'd' + Date.now(), label, value };
    saveDetails([...(draft.details || []), detail]);
    setNewDetailValue('');
    setNewDetailCustomLabel('');
  };
  const deleteDetail = (id) => saveDetails((draft.details || []).filter((x) => x.id !== id));

  return (
    <div className="space-y-4">
      <ResponsiveSelect
        value={area}
        onValueChange={handleSelect}
        options={AREAS.map((a) => ({ value: a.value, label: a.label }))}
        ariaLabel="Choose a profile section"
        className="h-11"
      />

      {area === 'personal' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary/70">Personal Details</p>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
              {saving ? (
                <>
                  <Loader2 size={13} className="" /> Saving…
                </>
              ) : saved ? (
                'Saved'
              ) : (
                'Saves as you type'
              )}
            </span>
          </div>
          <Field label="Their name">
            <Input
              value={draft.name || ''}
              onChange={set('name')}
              className="h-11"
              placeholder="Add their name"
            />
          </Field>
          <Field label="Nickname or preferred name">
            <Input
              value={draft.nickname || ''}
              onChange={set('nickname')}
              className="h-11"
              placeholder="What do you call them?"
            />
          </Field>
          <Field label="Phone number">
            <Input
              type="tel"
              value={draft.phone || ''}
              onChange={set('phone')}
              className="h-11"
              placeholder="e.g. +1 555 123 4567"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Birthday">
              <Input type="date" value={draft.birthday || ''} onChange={set('birthday')} className="h-11" />
            </Field>
            <Field label="Anniversary">
              <Input type="date" value={draft.anniversary || ''} onChange={set('anniversary')} className="h-11" />
            </Field>
          </div>

          <Field label="Home zip code">
            <Input
              value={draft.zipCode || ''}
              onChange={set('zipCode')}
              className="h-11"
              placeholder="e.g. 60601"
            />
          </Field>

          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Things They Love</label>
            {(draft.likes || []).filter(Boolean).length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {(draft.likes || []).filter(Boolean).map((like, i) => (
                  <span key={i} className="inline-flex items-start gap-1 max-w-full bg-secondary rounded-2xl pl-3 pr-1.5 py-1 text-sm">
                    <span className="break-words min-w-0 py-0.5">{like}</span>
                    <button onClick={() => removeLike(i)} className="text-muted-foreground hover:text-destructive mt-1 shrink-0" aria-label={`Remove ${like}`}>
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex items-start gap-1.5">
              <Textarea
                value={newLike}
                onChange={(e) => setNewLike(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addLike(); } }}
                rows={2}
                placeholder="Something they love — a whole phrase is fine"
                className="text-sm flex-1 resize-none"
              />
              <Button onClick={addLike} disabled={!newLike.trim()} size="sm" className="h-11 px-3 shrink-0">
                Add
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Additional info</label>
            {(draft.details || []).length > 0 && (
              <div className="space-y-1.5">
                {(draft.details || []).map((d) => (
                  <div key={d.id} className="flex items-start justify-between gap-2 bg-secondary/60 rounded-xl px-3 py-2">
                    <div className="text-sm min-w-0">
                      <span className="text-muted-foreground">{d.label}: </span>
                      <span className="font-medium break-words">{d.value}</span>
                    </div>
                    <button onClick={() => deleteDetail(d.id)} className="text-muted-foreground shrink-0 mt-0.5" aria-label={`Remove ${d.label}`}>
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="bg-card rounded-2xl border border-border p-3 space-y-2">
              <ResponsiveSelect
                value={newDetailCategory}
                onValueChange={setNewDetailCategory}
                options={DETAIL_CATEGORIES.map((c) => ({ value: c, label: c }))}
                ariaLabel="Detail category"
                className="h-11"
              />
              {newDetailCategory === 'Other' && (
                <Input
                  value={newDetailCustomLabel}
                  onChange={(e) => setNewDetailCustomLabel(e.target.value)}
                  placeholder="Label (e.g. Coffee order)"
                  className="h-10"
                />
              )}
              <Textarea
                value={newDetailValue}
                onChange={(e) => setNewDetailValue(e.target.value)}
                rows={2}
                placeholder="Details — a phrase or sentence is fine"
                className="text-sm resize-none"
              />
              <Button onClick={addDetail} disabled={!newDetailValue.trim()} className="w-full h-11">
                Add
              </Button>
            </div>
          </div>

          <Field label="Notes">
            <Textarea
              value={draft.notes || ''}
              onChange={set('notes')}
              rows={4}
              placeholder="Anything else worth remembering…"
            />
          </Field>

          <QuickLogActs personId={partnerPersonId} personName={draft.name} initialActName={initialActName} />
          <ScheduleAdder personName={draft.name} />
          <ScheduleList personName={draft.name} />
        </div>
      )}

      {area === 'memories' && (
        <div className="space-y-4">
          <PartnerRelatedEntries />
          <MonthlySupportSummary />
          <CompletedActs />
          <PersonHistoryLog isPartner />
        </div>
      )}

      {area === 'gifts' && <PersonGiftsInline person={partnerPerson || { name: draft.name }} />}

      {area === 'budget' && <PersonBudgetInline person={partnerPerson || { name: draft.name }} />}
    </div>
  );
}