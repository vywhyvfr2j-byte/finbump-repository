import React, { useState } from 'react';
import { useKeepsake } from '@/lib/keepsakeStore';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { Sparkles, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import GiftIdeaItem from '@/components/gifts/GiftIdeaItem';
import GiftTemplates from '@/components/gifts/GiftTemplates';
import EmptyState from '@/components/EmptyState';
import ThemePromptDialog from '@/components/ai/ThemePromptDialog';
import { CATEGORIES, OCCASIONS } from '@/lib/giftConstants';
import { buildNameCount, giftMatchesPerson } from '@/lib/giftMatch';
import { KsGifts } from '@/components/icons/KsIcons';

// Inline gift list scoped to a single person. Reuses the same store methods
// as the full gift tracker, so every add/edit/delete updates the overall
// gift features in real time.
export default function PersonGiftsInline({ person }) {
  const {
    giftIdeas, addGiftIdea, toggleGiftPurchased, cycleGiftStatus,
    deleteGiftIdea, updateGiftIdea, people,
  } = useKeepsake();

  const [qTitle, setQTitle] = useState('');
  const [qLink, setQLink] = useState('');
  const [qBudget, setQBudget] = useState('');
  const [qOccasion, setQOccasion] = useState('Other');
  const [qCategory, setQCategory] = useState('Other');
  const [filter, setFilter] = useState('All');
  const [themeOpen, setThemeOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const nameCounts = buildNameCount(people);
  const personGifts = giftIdeas.filter((g) => giftMatchesPerson(g, person, nameCounts));
  const filtered = filter === 'All' ? personGifts : personGifts.filter((g) => (g.category || 'Other') === filter);

  const handleQuickAdd = () => {
    if (!qTitle.trim()) return;
    addGiftIdea({
      title: qTitle.trim(),
      link: qLink.trim(),
      category: qCategory,
      occasion: qOccasion,
      person: person.name,
      personId: person.id || null,
      budget: qBudget ? Number(qBudget) : null,
    });
    setQTitle('');
    setQLink('');
    setQBudget('');
  };

  const handleAISuggest = async (theme) => {
    if (!person?.name || !theme) return;
    setAiLoading(true);
    try {
      const personGiftTitles = personGifts.map((g) => g.title);
      const otherTitles = giftIdeas.filter((g) => !giftMatchesPerson(g, person, nameCounts)).map((g) => g.title);
      const likesList = (person.likes || []).filter(Boolean);
      const detailsList = (person.details || []).filter((d) => d?.value).map((d) => `${d.label}: ${d.value}`);
      const otherItemsList = (person.otherItems || []).filter(Boolean);
      const context = [
        `Suggest 3 thoughtful gift ideas across different categories for ${person.name}.`,
        `Theme the giver asked for: "${theme}". Every idea must fit this theme.`,
        person.relation ? `Relationship: ${person.relation}.` : '',
        likesList.length ? `Things they like: ${likesList.join(', ')}.` : '',
        detailsList.length ? `Details — ${detailsList.join('; ')}.` : '',
        otherItemsList.length ? `Other things to know — ${otherItemsList.join('; ')}.` : '',
        person.notes ? `Notes: ${person.notes}.` : '',
        personGiftTitles.length ? `Already saved — avoid repeating: ${personGiftTitles.join(', ')}.` : '',
        otherTitles.length ? `Other people's gifts for context — don't suggest: ${otherTitles.join(', ')}.` : '',
        `Assign each to one of: ${CATEGORIES.join(', ')}.`,
        'For each: short title, category, one-sentence reason, estimated budget in USD, and a direct product page link.',
      ].filter(Boolean).join(' ');
      const res = await base44.functions.invoke('suggest-gifts', { prompt: context, includeCategory: true });
      (res.data.suggestions || []).forEach((s) => {
        const cat = CATEGORIES.includes(s.category) ? s.category : 'Other';
        addGiftIdea({
          title: s.title,
          category: cat,
          person: person.name,
          personId: person.id || null,
          budget: s.budget ?? null,
          note: s.reason || '',
          link: s.link || '',
          source: 'ai',
        });
      });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-card rounded-2xl border border-border p-3 space-y-2">
        <Input value={qTitle} onChange={(e) => setQTitle(e.target.value)} placeholder="Gift idea" className="h-10" />
        <Input value={qLink} onChange={(e) => setQLink(e.target.value)} placeholder="Link (optional)" className="h-10" />
        <div className="flex gap-2">
          <ResponsiveSelect
            value={qCategory}
            onValueChange={setQCategory}
            options={CATEGORIES.map((c) => ({ value: c, label: c }))}
            ariaLabel="Gift category"
            className="h-10"
          />
          <ResponsiveSelect
            value={qOccasion}
            onValueChange={setQOccasion}
            options={OCCASIONS.map((o) => ({ value: o, label: o }))}
            ariaLabel="Occasion"
            className="h-10"
          />
        </div>
        <div className="flex gap-2">
          <Input type="number" value={qBudget} onChange={(e) => setQBudget(e.target.value)} placeholder="Budget ($)" className="h-10" />
          <Button onClick={handleQuickAdd} disabled={!qTitle.trim()} className="h-10 flex-1">Add</Button>
        </div>
      </div>

      <div className="bg-accent/20 rounded-2xl border border-accent/40 p-3 space-y-2">
        <div className="flex items-center gap-2">
          <Sparkles className="text-accent-foreground" size={16} />
          <p className="text-sm font-medium">AI Gift Finder</p>
        </div>
        <p className="text-xs text-muted-foreground">We'll ask for a theme first, so the ideas fit what you have in mind.</p>
        <Button onClick={() => setThemeOpen(true)} disabled={aiLoading} className="w-full h-9 rounded-xl">
          {aiLoading ? (<><Loader2 size={14} className="" /> Thinking…</>) : 'Find 3 ideas'}
        </Button>
      </div>

      <ThemePromptDialog
        open={themeOpen}
        onOpenChange={setThemeOpen}
        kind="gift"
        personName={person?.preferredName || person?.name}
        onConfirm={handleAISuggest}
      />

      <GiftTemplates
        onAdd={(item) => addGiftIdea({ ...item, person: person.name, personId: person.id || null })}
      />

      <ResponsiveSelect
        value={filter}
        onValueChange={setFilter}
        options={[
          { value: 'All', label: 'All categories' },
          ...CATEGORIES.map((c) => ({ value: c, label: c })),
        ]}
        ariaLabel="Filter by category"
        className="h-10"
      />

      <div className="space-y-2">
        {filtered.map((g) => (
          <GiftIdeaItem
            key={g.id}
            idea={g}
            people={people}
            onToggle={toggleGiftPurchased}
            onCycleStatus={cycleGiftStatus}
            onDelete={deleteGiftIdea}
            onSaveActualCost={(id, v) => updateGiftIdea(id, { actualCost: v ? Number(v) : null })}
            onSaveEdit={updateGiftIdea}
          />
        ))}
        {filtered.length === 0 && (
          <EmptyState icon={KsGifts} title={`No ideas for ${person.name} yet`} subtitle="Add one above or use the AI Gift Finder." />
        )}
      </div>
    </div>
  );
}