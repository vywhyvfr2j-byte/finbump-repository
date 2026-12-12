import { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useKeepsake } from '@/lib/keepsakeStore';

// Counts come from the server, never from downloading the completion list:
// Home deliberately stopped loading completions on app open, and a garden card
// must not bring that download back.
const EMPTY = { acts: 0, memories: 0, counts: [], ready: false };
let cache = null;

export function useGarden({ detailed = false } = {}) {
  const { history, people } = useKeepsake();
  // Checking an act off grows the local history list even when it was never
  // downloaded, so its length is the revision that re-runs the count.
  const revision = history?.length ?? 0;
  const [data, setData] = useState(cache || EMPTY);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [acts, memories] = await Promise.all([
          base44.entities.ActCompletion.count({}),
          base44.entities.PersonalNote.count({ type: 'memory' }),
        ]);
        let counts = [];
        if (detailed) {
          const [byId, byName] = await Promise.all([
            base44.entities.ActCompletion.aggregate({ groupBy: 'personId' }),
            base44.entities.ActCompletion.aggregate({ groupBy: 'person' }),
          ]);
          counts = [
            ...(byId?.rows || []).map((row) => ({ key: row.personId, count: row.count || 0 })),
            ...(byName?.rows || []).map((row) => ({ key: row.person, count: row.count || 0 })),
          ];
        }
        if (!cancelled) {
          cache = { acts, memories, counts, ready: true };
          setData(cache);
        }
      } catch {
        // A garden that cannot be counted must not break the screen it sits on.
        if (!cancelled) setData((prev) => ({ ...prev, ready: true }));
      }
    })();
    return () => { cancelled = true; };
  }, [detailed, revision]);

  // Attributed completions become one plant per connection: matched by id
  // first, then by the name stamped on older records.
  const plants = useMemo(() => {
    if (!detailed || !Array.isArray(people) || !data.counts.length) return [];
    const totals = new Map();
    for (const row of data.counts) {
      if (!row.key) continue;
      const key = String(row.key).trim();
      const person =
        people.find((p) => p.id === row.key) ||
        people.find((p) => (p.name || '').trim().toLowerCase() === key.toLowerCase()) ||
        people.find((p) => (p.preferredName || '').trim().toLowerCase() === key.toLowerCase());
      if (!person) continue;
      const entry = totals.get(person.id) || {
        id: person.id,
        name: person.preferredName || person.name || 'Someone',
        count: 0,
      };
      entry.count += row.count;
      totals.set(person.id, entry);
    }
    return [...totals.values()].sort((a, b) => b.count - a.count);
  }, [data, people, detailed]);

  return { acts: data.acts, memories: data.memories, plants, ready: data.ready };
}