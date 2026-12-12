import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useKeepsake } from '@/lib/keepsakeStore';
import { PawPrint, Plus, X } from 'lucide-react';
import PetQuickAdd from './PetQuickAdd';
import { useI18n } from '@/lib/i18n/I18nContext';

// Pets belonging to this person (via ownerId), each linking to the pet's full
// profile — plus the form that creates one, so a new pet can be named right
// here instead of only being picked from pets that already exist.
export default function PersonPets({ person }) {
  const { t } = useI18n();
  const { pets, updatePet, addPet } = useKeepsake();
  const [adding, setAdding] = useState(false);
  const ownedPets = pets.filter((p) => p.ownerId === person.id);

  const unlinkPet = (petId) => updatePet(petId, { ownerId: '' });

  const handleAdd = ({ name, species }) => {
    addPet({ name, species, ownerId: person.id });
    setAdding(false);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
          <PawPrint size={13} /> Pets
          {ownedPets.length > 0 && <span className="text-muted-foreground/70">{ownedPets.length}</span>}
        </label>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          aria-label={adding ? t('people.cancel') : t('pets.addPetBtn')}
          className="relative flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary ks-hit"
        >
          {adding ? <X size={15} /> : <Plus size={15} />}
        </button>
      </div>

      {adding && <PetQuickAdd onSave={handleAdd} onCancel={() => setAdding(false)} />}

      {ownedPets.map((pet) => (
        <Link
          key={pet.id}
          to={`/pets?pet=${encodeURIComponent(pet.id)}`}
          className="flex items-center gap-3 bg-secondary/60 rounded-xl px-3 py-2.5 hover:bg-secondary "
        >
          <span className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <PawPrint size={16} className="text-primary" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">{pet.name}</p>
            <p className="text-[11px] text-muted-foreground truncate">
              {pet.species || 'Pet'}{pet.breed ? ` · ${pet.breed}` : ''}
            </p>
          </div>
          <span className="text-xs text-primary font-medium shrink-0">View →</span>
          <button
            onClick={(e) => { e.stopPropagation(); e.preventDefault(); unlinkPet(pet.id); }}
            className="text-muted-foreground hover:text-destructive shrink-0"
            aria-label={`Unlink ${pet.name}`}
          >
            <X size={16} />
          </button>
        </Link>
      ))}

      {!adding && ownedPets.length === 0 && (
        <p className="text-sm text-muted-foreground">{t('pets.noPetsDesc')}</p>
      )}
    </div>
  );
}