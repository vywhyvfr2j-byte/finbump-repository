import React, { useMemo, useState } from 'react';
import TopNav from '@/components/TopNav';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Download, Search } from 'lucide-react';
import { SCRIPTURE_SECTIONS, flattenScriptures } from '@/lib/content/scriptures/allScriptures';

const PAGE_SIZE = 40;

// Every scripture the app can draw from, in one place — searchable by tradition
// or wording, and downloadable as a plain text file.
export default function ScriptureLibrary() {
  const [query, setQuery] = useState('');
  const [tradition, setTradition] = useState('all');
  const [shown, setShown] = useState(PAGE_SIZE);

  const all = useMemo(() => flattenScriptures(), []);
  const traditions = useMemo(() => SCRIPTURE_SECTIONS.filter((t) => t.sections.length), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((v) => {
      if (tradition !== 'all' && v.tradition !== tradition) return false;
      if (!q) return true;
      return `${v.reference} ${v.text} ${v.explanation} ${v.section}`.toLowerCase().includes(q);
    });
  }, [all, query, tradition]);

  const visible = filtered.slice(0, shown);

  const download = () => {
    const lines = ['FinBump — Scripture library', `${filtered.length} passages`, ''];
    let lastTradition = '';
    let lastSection = '';
    filtered.forEach((v, i) => {
      if (v.tradition !== lastTradition) {
        lastTradition = v.tradition;
        lastSection = '';
        lines.push('', `=== ${v.traditionLabel} ===`, '');
      }
      if (v.section !== lastSection) {
        lastSection = v.section;
        lines.push('', `— ${v.section} —`, '');
      }
      lines.push(`${i + 1}. ${v.reference}`);
      lines.push(`   ${v.text}`);
      if (v.explanation) lines.push(`   ${v.explanation}`);
      lines.push('');
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'finbump-scriptures.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const pickTradition = (key) => {
    setTradition(key);
    setShown(PAGE_SIZE);
  };

  return (
    <div className="min-h-[100dvh] bg-background max-w-[440px] mx-auto pb-[calc(5.5rem_+_env(safe-area-inset-bottom))]">
      <TopNav title="Scripture library" subtitle="Every passage in the app" />

      <div className="px-5 pt-1 space-y-3">
        <p className="text-sm text-muted-foreground">
          {all.length} passages across {traditions.length} traditions — the core teachings, the seasonal readings, and the full daily rotation. Read them here, or download them as a text file.
        </p>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setShown(PAGE_SIZE); }}
            placeholder="Search a passage or its meaning"
            className="h-11 pl-9"
            aria-label="Search scriptures"
          />
        </div>

        <div className="-mx-5 px-5 flex gap-1.5 overflow-x-auto pb-1">
          {[{ key: 'all', label: 'All' }, ...traditions].map((t) => (
            <button
              key={t.key}
              onClick={() => pickTradition(t.key)}
              className={`shrink-0 min-h-11 px-3 rounded-full text-sm border  ${
                tradition === t.key
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-foreground border-border'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {filtered.length} of {all.length} passages
          </p>
          <Button onClick={download} disabled={!filtered.length} size="sm" className="h-11 px-3 shrink-0">
            <Download size={15} aria-hidden="true" /> Download
          </Button>
        </div>

        <div className="space-y-3">
          {visible.map((v, i) => (
            <article key={`${v.tradition}-${i}`} className="rounded-2xl border p-4 shadow-card ks-card-tint">
              <p className="text-xs uppercase tracking-wide text-primary/70 mb-1.5">
                {v.traditionLabel} · {v.section}
              </p>
              <p className="text-sm font-medium">{v.reference}</p>
              <p className="mt-1 text-sm leading-relaxed">{v.text}</p>
              {v.explanation && (
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{v.explanation}</p>
              )}
            </article>
          ))}
        </div>

        {!filtered.length && (
          <p className="py-8 text-center text-sm text-muted-foreground">No passages match that search.</p>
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