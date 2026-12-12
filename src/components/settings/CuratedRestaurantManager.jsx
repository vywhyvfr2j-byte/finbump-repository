import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { MEAL_DIETARY } from '@/lib/mealConstants';
import { Table2, Plus, Pencil, Trash2 } from 'lucide-react';

// Admin-only: the owner's own restaurant recommendations, kept in the app
// rather than in a spreadsheet. The finder shows this list and filters it by
// the dietary needs a host picks, so each place carries the needs it suits.
const EMPTY = { name: '', address: '', area: '', cuisine: '', priceBand: '', notes: '', dietary: [] };

export default function CuratedRestaurantManager() {
  const { toast } = useToast();
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () =>
    base44.entities.CuratedRestaurant.list('-created_date', 200)
      .then((data) => setRows(Array.isArray(data) ? data : data?.items || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const toggleDietary = (tag) =>
    setForm((f) => ({
      ...f,
      dietary: f.dietary.includes(tag) ? f.dietary.filter((d) => d !== tag) : [...f.dietary, tag],
    }));

  const startEdit = (row) => {
    setEditingId(row.id);
    setForm({
      name: row.name || '',
      address: row.address || '',
      area: row.area || '',
      cuisine: row.cuisine || '',
      priceBand: row.priceBand || '',
      notes: row.notes || '',
      dietary: row.dietary || [],
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY);
  };

  const save = async () => {
    if (!form.name.trim()) {
      toast({ title: 'Give the place a name', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, name: form.name.trim() };
      if (editingId) {
        await base44.entities.CuratedRestaurant.update(editingId, payload);
      } else {
        await base44.entities.CuratedRestaurant.create(payload);
      }
      toast({ title: editingId ? 'Place updated' : 'Place added' });
      cancelEdit();
      await load();
    } catch {
      toast({ title: 'Save failed', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row) => {
    try {
      await base44.entities.CuratedRestaurant.delete(row.id);
      if (editingId === row.id) cancelEdit();
      await load();
      toast({ title: 'Place removed' });
    } catch {
      toast({ title: 'Could not remove it', variant: 'destructive' });
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Table2 size={16} className="text-accent shrink-0" />
        <div className="min-w-0">
          <p className="font-heading text-sm font-semibold">Curated restaurant list</p>
          <p className="text-xs text-muted-foreground">
            {rows.length === 0
              ? 'No places yet — hosts see this list inside the restaurant finder.'
              : `${rows.length} ${rows.length === 1 ? 'place' : 'places'} hosts can pick from.`}
          </p>
        </div>
      </div>

      {rows.length > 0 && (
        <div className="space-y-1.5">
          {rows.map((row) => (
            <div key={row.id} className="flex items-start gap-2 rounded-lg border border-border px-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium leading-tight truncate">{row.name}</p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {[row.cuisine, row.area].filter(Boolean).join(' · ') || '—'}
                </p>
                {(row.dietary || []).length > 0 && (
                  <p className="text-[11px] text-muted-foreground truncate">{row.dietary.join(', ')}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => startEdit(row)}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-secondary/60 shrink-0"
                aria-label={`Edit ${row.name}`}
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                onClick={() => remove(row)}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-destructive/10 shrink-0"
                aria-label={`Remove ${row.name}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2 pt-1">
        <p className="text-xs font-medium text-muted-foreground">
          {editingId ? 'Edit this place' : 'Add a place'}
        </p>
        <Input
          value={form.name}
          onChange={(e) => set({ name: e.target.value })}
          placeholder="Restaurant name"
          className="h-11"
        />
        <Input
          value={form.address}
          onChange={(e) => set({ address: e.target.value })}
          placeholder="Street address"
          className="h-11"
        />
        <div className="flex gap-2">
          <Input
            value={form.area}
            onChange={(e) => set({ area: e.target.value })}
            placeholder="Area or town"
            className="h-11"
          />
          <Input
            value={form.cuisine}
            onChange={(e) => set({ cuisine: e.target.value })}
            placeholder="Cuisine"
            className="h-11"
          />
        </div>
        <Input
          value={form.priceBand}
          onChange={(e) => set({ priceBand: e.target.value })}
          placeholder="Price per person, e.g. $20–40"
          className="h-11"
        />
        <Textarea
          value={form.notes}
          onChange={(e) => set({ notes: e.target.value })}
          placeholder="Why it is on the list — what to order, when to book"
          className="min-h-[64px]"
        />

        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1.5">Dietary needs it suits</p>
          <div className="flex flex-wrap gap-1.5">
            {MEAL_DIETARY.map((tag) => (
              <button
                key={tag}
                type="button"
                aria-pressed={form.dietary.includes(tag)}
                onClick={() => toggleDietary(tag)}
                className={`px-3 h-8 rounded-full border text-xs  ${
                  form.dietary.includes(tag)
                    ? 'border-primary bg-primary/10 font-medium'
                    : 'border-border text-muted-foreground'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <Button onClick={save} disabled={saving} className="h-10 flex-1">
            {editingId ? (
              saving ? 'Saving…' : 'Save changes'
            ) : (
              <>
                <Plus size={14} /> {saving ? 'Adding…' : 'Add place'}
              </>
            )}
          </Button>
          {editingId && (
            <Button variant="outline" onClick={cancelEdit} className="h-10">
              Cancel
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}