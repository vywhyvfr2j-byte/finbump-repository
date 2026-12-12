import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useKeepsake } from '@/lib/keepsakeStore';
import TopNav from '@/components/TopNav';
import { Camera, Loader2, Sparkles, MessageCircle, CalendarRange } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from '@/components/ui/use-toast';
import ResponsiveSelect from '@/components/ui/responsive-select';
import PartnerAreaDropdown from '@/components/profile/PartnerAreaDropdown';
import { findPartnerPerson, profileFromPerson, personPatchFromProfile } from '@/lib/partnerProfile';
import { DEFAULT_PROFILE } from '@/lib/store/defaults';

import PartnerRelatedEntries from '@/components/profile/PartnerRelatedEntries';
import PersonGoalsDropdown from '@/components/people/PersonGoalsDropdown';
import ContactTimeline from '@/components/people/ContactTimeline';
import PhotoGallery from '@/components/shared/PhotoGallery';
import { useEnsureEntities } from '@/hooks/useEnsureEntities';
import { useI18n } from '@/lib/i18n/I18nContext';

const PARTNER_RELATIONS_I18N = [
  { key: 'partner', labelKey: 'partner.relationPartner', emoji: '💍' },
  { key: 'spouse', labelKey: 'partner.relationSpouse', emoji: '💍' },
  { key: 'husband', labelKey: 'partner.relationHusband', emoji: '🤵' },
  { key: 'wife', labelKey: 'partner.relationWife', emoji: '👰' },
  { key: 'other', labelKey: 'partner.relationOther', emoji: '🙂' },
];

export default function PartnerProfile() {
  useEnsureEntities(['movieIdeas', 'bookIdeas', 'seriesIdeas', 'treatIdeas', 'favoriteIdeas']);
  const { t } = useI18n();
  const { profile, updateProfile, people, updatePerson, addPerson } = useKeepsake();
  const partnerPerson = findPartnerPerson(people);
  // The partner's contact record is the only source of truth. A leftover local
  // profile mirror must never stand in for a partner — that is how a name from
  // an earlier setup used to show up here as if it were the partner.
  const partner = partnerPerson ? profileFromPerson(partnerPerson, profile) : { ...DEFAULT_PROFILE };
  const [draft, setDraftState] = useState(partner);
  const draftRef = useRef(partner);
  const saveTimer = useRef(null);
  const pendingSave = useRef(false);
  const syncedId = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef(null);

  // The panel has no edit mode: it always edits this draft, which is loaded
  // from the partner's contact record whenever a different record arrives
  // (first load included), so every field is ready to change at any time.
  useEffect(() => {
    const id = partnerPerson?.id || null;
    if (id !== syncedId.current) {
      syncedId.current = id;
      draftRef.current = { ...partner };
      setDraftState({ ...partner });
    }
  }, [partnerPerson?.id]);

  const persist = async (next) => {
    pendingSave.current = false;
    const patch = personPatchFromProfile(next);
    setSaving(true);
    try {
      // The contact record is the source of truth, so wait for the write to
      // actually land — retrying once, because these writes can time out
      // server-side. Telling the user it saved while the record still held the
      // old details is what made the edit look broken.
      if (partnerPerson) {
        await updatePerson(partnerPerson.id, patch).catch(() => updatePerson(partnerPerson.id, patch));
      } else if ((patch.name || '').trim()) {
        // No partner saved yet — the first save creates their contact record,
        // so this page never falls back to the local profile mirror.
        addPerson({ ...patch, relation: 'partner' });
      }
      updateProfile(next);
      setSaved(true);
    } catch {
      setSaved(false);
      toast({
        title: t('partner.saveFailed'),
        description: t('partner.saveFailedHint'),
        variant: 'destructive',
        duration: 6000,
      });
    } finally {
      setSaving(false);
    }
  };

  // Typing updates the draft at once and saves shortly after it settles, so
  // there is no Save button to find and no keystroke is lost.
  const setDraft = (updater) => {
    const next = typeof updater === 'function' ? updater(draftRef.current) : updater;
    draftRef.current = next;
    setDraftState(next);
    setSaved(false);
    pendingSave.current = true;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => persist(next), 800);
  };
  const persistRef = useRef(persist);
  persistRef.current = persist;

  // Leaving the page with a save still queued sends it instead of dropping it.
  useEffect(() => () => {
    clearTimeout(saveTimer.current);
    if (pendingSave.current) persistRef.current(draftRef.current);
  }, []);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
    setDraft((d) => ({ ...d, photoUrl: file_url }));
    setUploading(false);
  };

  return (
    <div className="min-h-[100dvh] bg-background max-w-[440px] mx-auto pb-[calc(5.5rem_+_env(safe-area-inset-bottom))]">
      <TopNav
        title={draft.name || partner.name || t('relation.partnerCap')}
        subtitle={t('partner.subtitle')}
        back={false}
      />

      {/* Avatar header */}
      <div className="flex flex-col items-center px-5 pt-2 pb-6">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="relative w-20 h-20 rounded-full shadow-lg shadow-primary/20"
        >
          {(draft.photoUrl || partner.photoUrl) ? (
            <img
              src={draft.photoUrl || partner.photoUrl}
              alt={draft.name || partner.name}
              loading="lazy"
              className="w-20 h-20 rounded-full object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-full ks-brand-gradient flex items-center justify-center text-primary-foreground font-display text-2xl font-semibold">
              {(draft.name || partner.name || '?').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center">
            {uploading ? <Loader2 size={14} className="" /> : <Camera size={14} />}
          </div>
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
        <h2 className="font-display text-xl font-semibold mt-3">{draft.name || partner.name || t('partner.addName')}</h2>
        {partnerPerson && (
          <div className="mt-2 flex items-center gap-2">
            <ResponsiveSelect
              value={partnerPerson.relation || 'partner'}
              onValueChange={(v) => updatePerson(partnerPerson.id, { relation: v })}
              options={PARTNER_RELATIONS_I18N.map((r) => ({
                value: r.key,
                label: `${r.emoji} ${t(r.labelKey)}`,
              }))}
              ariaLabel={t('relation.partnerCap')}
              className="h-8 w-auto min-w-[140px] text-xs gap-1"
            />
          </div>
        )}
      </div>

      <div className="px-5 space-y-4">
        <div className="space-y-2">
          <Link
            to={`/gift-tracker?person=${encodeURIComponent(partner.name || '')}`}
            className="flex items-center justify-center gap-2 w-full h-11 rounded-2xl bg-primary/10 text-primary font-medium text-sm hover:bg-primary/15 "
          >
            <Sparkles size={16} /> {partner.name ? t('partner.findGift', { name: partner.name }) : t('partner.findGiftFallback')}
          </Link>
          <Link
            to="/message-writer"
            className="flex items-center justify-center gap-2 w-full h-11 rounded-2xl bg-accent/10 text-accent-foreground font-medium text-sm hover:bg-accent/15 "
          >
            <MessageCircle size={16} /> {t('partner.writeMessage')}
          </Link>
          {partnerPerson?.id && (
            <Link
              to={`/memory-summary?person=${partnerPerson.id}`}
              className="flex items-center justify-center gap-2 w-full h-11 rounded-2xl bg-secondary/15 text-secondary-foreground font-medium text-sm hover:bg-secondary/25 "
            >
              <CalendarRange size={16} /> {t('memorySummary.seeTheirYear')}
            </Link>
          )}
        </div>

        <div className="rounded-2xl border p-4 shadow-card ks-card-tint">
          <PartnerAreaDropdown
            saving={saving}
            saved={saved}
            draft={draft}
            setDraft={setDraft}
            partnerPersonId={partnerPerson?.id}
            partnerPerson={partnerPerson}
            initialActName={new URLSearchParams(window.location.search).get('act') || ''}
          />
        </div>

        {partnerPerson?.id && (
          <div className="rounded-2xl border p-4 shadow-card ks-card-tint">
            <PhotoGallery
              photos={partnerPerson.photos}
              onChange={(photos) => updatePerson(partnerPerson.id, { photos })}
            />
          </div>
        )}

        <PartnerRelatedEntries />

        <PersonGoalsDropdown personId={partnerPerson?.id} personName={partner.name} />

        {partnerPerson?.id && (
          <ContactTimeline personId={partnerPerson.id} personName={partner.name} />
        )}
      </div>
    </div>
  );
}