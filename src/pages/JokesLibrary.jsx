import React, { useMemo, useState } from 'react';
import TopNav from '@/components/TopNav';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Download, Search } from 'lucide-react';
import { buildJokePool, JOKE_CATEGORIES, jokeCategoryLabel } from '@/lib/content/jokeCategories';

const PAGE_SIZE = 40;

// Every joke in the library, in one place — searchable by category or wording,
// and downloadable as a plain text file.
export default function JokesLibrary() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [shown, setShown] = useState(PAGE_SIZE);

  const all = useMemo(() => buildJokePool([]), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((j) => {
      if (category !== 'all' && j.category !== category) return false;
      if (!q) return true;
      return `${j.joke || ''} ${jokeCategoryLabel(j.category)}`.toLowerCase().includes(q);
    });
  }, [all, query, category]);

  const visible = filtered.slice(0, shown);

  const download = () => {
    const lines = ['FinBump — Jokes', `${filtered.length} jokes`, ''];
    let last = '';
    filtered.forEach((j, i) => {
      if (j.category !== last) {
        last = j.category;
        lines.push('', `— ${jokeCategoryLabel(last)} —`, '');
      }
      lines.push(`${i + 1}. ${j.joke}`, '');
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'finbump-jokes.txt';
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
      <TopNav title="Jokes" subtitle="The whole library" />

      <div className="px-5 pt-1 space-y-3">
        <p className="text-sm text-muted-foreground">
          {all.length} jokes for a lighter moment. Read them all here, or download them as a text file.
        </p>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setShown(PAGE_SIZE); }}
            placeholder="Search a joke or category"
            className="h-11 pl-9"
            aria-label="Search jokes"
          />
        </div>

        <div className="-mx-5 px-5 flex gap-1.5 overflow-x-auto pb-1">
          {[{ key: 'all', label: 'All' }, ...JOKE_CATEGORIES].map((c) => (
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
            {filtered.length} of {all.length} jokes
          </p>
          <Button onClick={download} disabled={!filtered.length} size="sm" className="h-11 px-3 shrink-0">
            <Download size={15} aria-hidden="true" /> Download
          </Button>
        </div>

        <div className="space-y-3">
          {visible.map((j, i) => (
            <article key={i} className="rounded-2xl border p-4 shadow-card ks-card-tint">
              <p className="text-xs uppercase tracking-wide text-primary/70 mb-1.5">
                {jokeCategoryLabel(j.category)}
              </p>
              <p className="text-sm leading-relaxed">{j.joke}</p>
            </article>
          ))}
        </div>

        {!filtered.length && (
          <p className="py-8 text-center text-sm text-muted-foreground">No jokes match that search.</p>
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