import React, { useState, useEffect } from 'react';
import { useKeepsake } from '@/lib/keepsakeStore';
import { base44 } from '@/api/base44Client';
import { retailerSearchUrl } from '@/lib/giftPurchase';
import { classifyRelation } from '@/lib/peopleConstants';

// The gift finder: one personalized retailer search per gift category, tuned to
// the selected person's profile, notes and interests. Shared by the unified
// Gifts page and a person's own gift area so the finder is built once.
const GIFT_CATEGORIES = [
  { label: 'Gift Cards', emoji: '🎁', query: 'gift card' },
  { label: 'Flowers', emoji: '💐', query: 'flowers bouquet delivery' },
  { label: 'Chocolates', emoji: '🍫', query: 'gourmet chocolates gift box' },
  { label: 'Perfume', emoji: '🌸', query: 'perfume fragrance gift set' },
  { label: 'Jewelry', emoji: '💍', query: 'jewelry gift' },
  { label: 'Books', emoji: '📚', query: 'bestseller book gift' },
  { label: 'Spa & Self-Care', emoji: '🧖', query: 'spa self care gift set' },
  { label: 'Experiences', emoji: '🎟️', query: 'experience gift voucher' },
];

const RELATION_GUIDANCE = {
  partner: 'your partner or spouse',
  kids: 'a child — keep it age-appropriate, fun, safe, and child-friendly',
  grandkids: 'a grandchild — thoughtful and age-considerate, easy to enjoy',
  siblings: 'a sibling — casual and familiar',
  parents: 'a parent — warm and respectful',
  other: 'the recipient',
};

function personContext(p) {
  if (!p) return '';
  const parts = [];
  const name = p.preferredName || p.name;
  if (name) parts.push(name);
  if (p.birthday) parts.push(`birthday: ${p.birthday}`);
  if (p.anniversary) parts.push(`anniversary: ${p.anniversary}`);
  const likes = (p.likes || []).filter(Boolean);
  if (likes.length) parts.push(`things they love: ${likes.join(', ')}`);
  const prefs = p.preferences || {};
  const prefEntries = Object.entries(prefs).filter(([, v]) => v);
  if (prefEntries.length) parts.push(`preferences: ${prefEntries.map(([k, v]) => `${k} ${v}`).join(', ')}`);
  const details = (p.details || []).filter((d) => d.label && d.value);
  if (details.length) parts.push(`details: ${details.map((d) => `${d.label} ${d.value}`).join(', ')}`);
  if (p.zipCode) parts.push(`local area zip: ${p.zipCode}`);
  if (p.notes) parts.push(`notes: ${p.notes}`);
  return parts.join('; ');
}

export default function GiftOptionsGrid({ person }) {
  const { giftIdeas, myPreferences } = useKeepsake();
  const [queries, setQueries] = useState({});
  const [loading, setLoading] = useState(false);

  const personName = person ? (person.preferredName || person.name) : '';

  // Generate one tailored shopping query per category from the person's profile,
  // relationship and the ideas already saved for them.
  useEffect(() => {
    if (!person) {
      setQueries({});
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    setQueries({});

    const relKey = classifyRelation(person.relation);
    const guidance = RELATION_GUIDANCE[relKey] || 'the recipient';
    const personBlock = personContext(person);

    const existingTitles = giftIdeas
      .filter((g) => (person.id && g.personId === person.id) ||
        ((g.person || '').toLowerCase() === (person.name || '').toLowerCase()))
      .map((g) => g.title)
      .filter(Boolean).slice(0, 8);
    const existingBlock = existingTitles.length
      ? `Gift ideas already saved for them: ${existingTitles.join(', ')}.`
      : '';

    const prompt = [
      `Create one personalized shopping search query for each of these gift categories, tailored to ${personName}.`,
      `The recipient is ${guidance}.`,
      'Each query should be specific enough to find a real, thoughtful product for THIS person — weave in their interests, preferences, notes, and relationship where relevant.',
      'Keep each query under 8 words, optimized for an online shopping search (no quotes, no punctuation at the end).',
      personBlock ? `About the recipient: ${personBlock}.` : '',
      existingBlock,
      `Return exactly ${GIFT_CATEGORIES.length} queries, one per category, in the same order.`,
    ].filter(Boolean).join(' ');

    base44.functions.invoke('suggest-gift-queries', { prompt })
      .then((res) => {
        if (cancelled) return;
        const map = {};
        (res.data.queries || []).forEach((q) => {
          if (q.category && q.query) map[q.category] = q.query;
        });
        setQueries(map);
      })
      .catch(() => { /* silent — fall back to generic queries */ })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [person?.id]);

  if (!person) return null;

  const store = (myPreferences.shoppingLocations || []).find(Boolean);

  return (
    <section className="mb-5">
      <h3 className="font-display text-base font-semibold mb-2.5 flex items-center gap-2">
        Gift Options
        {loading && (
          <span className="text-xs font-normal text-muted-foreground inline-flex items-center gap-1">
            <span className="w-3 h-3 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full " />
            personalizing…
          </span>
        )}
      </h3>
      <p className="text-xs text-muted-foreground mb-2.5 -mt-1.5">
        {loading
          ? `Tailoring links to ${personName}'s profile…`
          : `Links tailored to ${personName}'s profile, notes, and interests.`}
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        {GIFT_CATEGORIES.map((cat) => {
          const personalized = queries[cat.label];
          const query = personalized ? `${personalized} for ${personName}` : `${cat.query} for ${personName}`;
          return (
            <a
              key={cat.label}
              href={retailerSearchUrl(query, store)}
              target="_blank"
              rel="noreferrer"
              title={`Search ${cat.label} for ${personName}`}
              className="flex items-center gap-2.5 bg-card border border-border rounded-2xl p-3.5 hover:bg-secondary/40 "
            >
              <span className="text-2xl leading-none">{cat.emoji}</span>
              <div className="min-w-0">
                <span className="text-sm font-medium block">{cat.label}</span>
                {personalized && (
                  <span className="text-[11px] text-muted-foreground block truncate">{personalized}</span>
                )}
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}