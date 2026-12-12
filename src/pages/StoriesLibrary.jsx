import React, { useMemo, useState } from 'react';
import TopNav from '@/components/TopNav';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Download, Search } from 'lucide-react';
import { buildStoryPool, STORY_CATEGORIES, STORY_CATEGORY_LABELS } from '@/lib/content/storyCategories';

const PAGE_SIZE = 40;

// Every encouraging true story the daily feed can draw from, in one place —
// searchable by category or wording, and downloadable as a plain text file.
export default function StoriesLibrary() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [shown, setShown] = useState(PAGE_SIZE);

  const all = useMemo(() => buildStoryPool([]), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (!q) return true;
      return `${s.story || ''} ${s.storySource || ''} ${STORY_CATEGORY_LABELS[s.category] || ''}`.toLowerCase().includes(q);
    });
  }, [all, query, category]);

  const visible = filtered.slice(0, shown);

  const download = () => {
    const lines = ['FinBump — Encouraging stories', `${filtered.length} stories`, ''];
    let last = '';
    filtered.forEach((s, i) => {
      if (s.category !== last) {
        last = s.category;
        lines.push('', `— ${STORY_CATEGORY_LABELS[last] || last} —`, '');
      }
      lines.push(`${i + 1}. ${s.story}`, `Source: ${s.storySource || '—'}`, '');
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'finbump-encouraging-stories.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const pickCategory = (key) => {
    setCategory(key);
    setShown(PAGE_SIZE);
  };

  return (
    <div className="min-h-[100dvh] bg-background max-w-[440px] mx-auto pb-[calc(5.5rem_+_env(safe-area-inset-bottom))]">
      <TopNav title="Encouraging stories" subtitle="The whole library" />

      <div className="px-5 pt-1 space-y-3">
        <p className="text-sm text-muted-foreground">
          {all.length} true stories rotate into your daily encouragement. Read them all here, or download them as a text file.
        </p>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setShown(PAGE_SIZE); }}
            placeholder="Search a story or its source"
            className="h-11 pl-9"
            aria-label="Search stories"
          />
        </div>

        <div className="-mx-5 px-5 flex gap-1.5 overflow-x-auto pb-1">
          {[{ key: 'all', label: 'All' }, ...STORY_CATEGORIES].map((c) => (
            <button
              key={c.key}
              onClick={() => pickCategory(c.key)}
              className={`shrink-0 min-h-11 px-3 rounded-full text-sm border  ${
                category === c.key
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-foreground border-border'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {filtered.length} of {all.length} stories
          </p>
          <Button onClick={download} disabled={!filtered.length} size="sm" className="h-11 px-3 shrink-0">
            <Download size={15} aria-hidden="true" /> Download
          </Button>
        </div>

        <div className="space-y-3">
          {visible.map((s, i) => (
            <article key={i} className="rounded-2xl border p-4 shadow-card ks-card-tint">
              <p className="text-xs uppercase tracking-wide text-primary/70 mb-1.5">
                {STORY_CATEGORY_LABELS[s.category] || s.category}
              </p>
              <p className="text-sm leading-relaxed">{s.story}</p>
              {s.storySource && (
                <p className="mt-2 text-xs text-muted-foreground italic break-words">Source: {s.storySource}</p>
              )}
            </article>
          ))}
        </div>

        {!filtered.length && (
          <p className="py-8 text-center text-sm text-muted-foreground">No stories match that search.</p>
        )}

        {shown < filtered.length && (
          <Button variant="outline" className="w-full h-11" onClick={() => setShown((n) => n + PAGE_SIZE)}>
            Show {Math.min(PAGE_SIZE, filtered.length - shown)} more
          </Button>
        )}
      </div>
    </div>
  );
}