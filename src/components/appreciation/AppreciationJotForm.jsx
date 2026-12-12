import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { useKeepsake } from '@/lib/keepsakeStore';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { useI18n } from '@/lib/i18n/I18nContext';
import { findPartnerPerson } from '@/lib/partnerProfile';

// The picker's "Anyone" row needs a real option value — the shared menu cannot
// carry an empty string — so it stands for '' (a note about no one in
// particular) and is mapped back on change.
const ANYONE = '__anyone__';

// The daily appreciation jot, living on the appreciation page itself so the
// calendar is where you both write a note and look back on the ones you kept.
export default function AppreciationJotForm() {
  const { t } = useI18n();
  const { addPersonalNote, people } = useKeepsake();
  const [text, setText] = useState('');
  const [personId, setPersonId] = useState('');
  const [saved, setSaved] = useState(false);

  const partner = findPartnerPerson(people || []);

  const handleSave = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    addPersonalNote(trimmed, 'appreciation', personId || partner?.id || null);
    setText('');
    setSaved(true);
  };

  return (
    <section className="rounded-2xl border border-primary/20 bg-card shadow-card px-4 py-4">
      <h2 className="font-display text-base font-semibold flex items-center gap-2">
        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/15 text-primary">
          <Heart size={16} />
        </span>
        {t('appreciation.jotTitle')}
      </h2>
      <p className="text-xs text-muted-foreground mt-1">{t('appreciation.jotHint')}</p>

      <Textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (saved) setSaved(false);
        }}
        placeholder={t('appreciation.jotPlaceholder')}
        rows={3}
        className="mt-3"
      />

      {people && people.length > 0 && (
        <ResponsiveSelect
          value={personId || ANYONE}
          onValueChange={(next) => setPersonId(next === ANYONE ? '' : next)}
          options={[
            { value: ANYONE, label: t('appreciation.jotAnyone') },
            ...people.map((p) => ({ value: p.id, label: p.preferredName || p.name })),
          ]}
          ariaLabel={t('appreciation.jotWho')}
          title={t('appreciation.jotWho')}
          className="mt-2"
        />
      )}

      <div className="mt-3 flex items-center justify-end gap-3">
        {saved && <span className="text-xs text-muted-foreground">{t('appreciation.jotSaved')}</span>}
        <Button onClick={handleSave} disabled={!text.trim()} className="rounded-xl">
          {t('common.save')}
        </Button>
      </div>
    </section>
  );
}