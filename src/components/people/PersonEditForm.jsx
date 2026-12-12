import React, { useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { RELATIONS, personInitials } from '@/lib/peopleConstants';
import { base44 } from '@/api/base44Client';
import { Camera, Info, Loader2 } from 'lucide-react';
import BirthdayInput from '@/components/people/BirthdayInput';

export default function PersonEditForm({ draft, setDraft, onSave, onCancel }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
    setDraft((d) => ({ ...d, photoUrl: file_url }));
    setUploading(false);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="relative w-16 h-16 rounded-full"
        >
          {draft.photoUrl ? (
            <img src={draft.photoUrl} alt={draft.name} loading="lazy" className="w-16 h-16 rounded-full object-cover" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center text-muted-foreground font-display text-xl font-semibold">
              {personInitials(draft)}
            </div>
          )}
          <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-card border border-border flex items-center justify-center">
            {uploading ? <Loader2 size={12} className="" /> : <Camera size={12} />}
          </div>
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <Input value={draft.name || ''} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} placeholder="First name" aria-label="First name" className="h-11" />
        <Input value={draft.lastName || ''} onChange={(e) => setDraft((d) => ({ ...d, lastName: e.target.value }))} placeholder="Last name (optional)" aria-label="Last name" className="h-11" />
      </div>
      <Input value={draft.preferredName || ''} onChange={(e) => setDraft((d) => ({ ...d, preferredName: e.target.value }))} placeholder="Preferred name (optional)" className="h-11" />
      <ResponsiveSelect
        value={draft.relation}
        onValueChange={(v) => setDraft((d) => ({ ...d, relation: v }))}
        options={RELATIONS.map((r) => ({ value: r.key, label: `${r.emoji} ${r.label}` }))}
        ariaLabel="Relationship"
        className="h-11"
      />
      <p className="flex items-start gap-1.5 rounded-lg bg-secondary/30 px-2.5 py-2 text-[11px] leading-relaxed text-muted-foreground">
        <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>Two people with the same name? A last name or a preferred name like “Sarah M.” tells them apart when you pick a contact. Without a photo, their initials are shown.</span>
      </p>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground pl-1">🎂 Birthday</label>
        <BirthdayInput value={draft.birthday || ''} onChange={(v) => setDraft((d) => ({ ...d, birthday: v }))} />
        <p className="text-[11px] text-muted-foreground/80 pl-1">Month and day are enough — the year is optional.</p>
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground pl-1">💍 Anniversary</label>
        <Input type="date" value={draft.anniversary || ''} onChange={(e) => setDraft((d) => ({ ...d, anniversary: e.target.value }))} className="h-11" />
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground pl-1">📍 Home zip code</label>
        <Input value={draft.zipCode || ''} onChange={(e) => setDraft((d) => ({ ...d, zipCode: e.target.value }))} placeholder="e.g. 60601" className="h-11" />
      </div>
      <Textarea value={draft.notes} onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))} placeholder="Notes (sizes, likes, etc.)" className="min-h-[70px]" />
      <div className="flex gap-2">
        <Button onClick={onSave} className="flex-1 h-10">Save</Button>
        <Button onClick={onCancel} variant="outline" className="flex-1 h-10">Cancel</Button>
      </div>
    </div>
  );
}