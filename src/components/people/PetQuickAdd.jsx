import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n/I18nContext';

// Small name / type form for adding a pet straight from a contact's profile,
// so a pet can be created here instead of only picked from ones that already
// exist elsewhere.
export default function PetQuickAdd({ onSave, onCancel }) {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('');

  const save = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave({ name: trimmed, species: species.trim() });
    setName('');
    setSpecies('');
  };

  return (
    <div className="rounded-xl border p-3 space-y-2.5 ks-card-tint">
      <Input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } }}
        placeholder={t('pets.namePlaceholder')}
        aria-label={t('pets.namePlaceholder')}
        className="h-11"
        autoFocus
      />
      <Input
        value={species}
        onChange={(e) => setSpecies(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } }}
        placeholder={t('pets.speciesPlaceholder')}
        aria-label={t('pets.speciesAria')}
        className="h-11"
      />
      <div className="flex gap-2">
        <Button variant="outline" onClick={onCancel} className="flex-1 h-11">
          {t('people.cancel')}
        </Button>
        <Button onClick={save} disabled={!name.trim()} className="flex-1 h-11">
          {t('pets.savePet')}
        </Button>
      </div>
    </div>
  );
}