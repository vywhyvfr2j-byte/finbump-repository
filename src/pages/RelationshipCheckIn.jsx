import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Check, HandHeart, MessageCircle, ChevronRight } from 'lucide-react';
import { useKeepsake } from '@/lib/keepsakeStore';
import { classifyRelation } from '@/lib/peopleConstants';
import { pickCheckInPrompt, CONNECTION_LEVELS, resolveCheckInDays, checkInCadenceLabel } from '@/lib/content/relationshipCheckIns';
import TopNav from '@/components/TopNav';
import ConnectionRating from '@/components/relationship/ConnectionRating';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

const noteDate = (note) => note.created_date || note.createdAt || null;

// The check-in links out to acts, prayer and a message. The draft lives in
// sessionStorage so a minute spent thinking is never lost by stepping away.
const DRAFT_KEY = 'ks_relationship_checkin_draft';
const readDraft = () => {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || {};
  } catch {
    return {};
  }
};

// The three-weekly pause: one minute of honest reflection on how the user is
// nurturing their partnership, answered with a simple "how connected do you
// feel" and an optional line about what they'd like to give more of.
export default function RelationshipCheckIn() {
  const { people, personalNotes, addPersonalNote, settings } = useKeepsake();
  const cadenceDays = resolveCheckInDays(settings?.relationshipCheckInDays);
  const cadenceLabel = checkInCadenceLabel(cadenceDays);
  const partner = useMemo(
    () => (people || []).find((p) => classifyRelation(p.relation) === 'partner'),
    [people]
  );
  const checkIns = useMemo(
    () => (personalNotes || []).filter((n) => n.type === 'relationship_checkin'),
    [personalNotes]
  );
  const last = useMemo(
    () => checkIns.map(noteDate).filter(Boolean).sort().pop() || null,
    [checkIns]
  );

  const [rating, setRating] = useState(() => readDraft().rating || 0);
  const [note, setNote] = useState(() => readDraft().note || '');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (saved) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ rating, note }));
    } catch {}
  }, [rating, note, saved]);

  const partnerName = partner?.preferredName || partner?.name || 'your partner';
  const prompt = pickCheckInPrompt(checkIns.length);

  const save = () => {
    if (!rating) return;
    const level = CONNECTION_LEVELS.find((l) => l.value === rating);
    const text = `How connected I feel: ${rating} of 5 — ${level?.label || ''}${note.trim() ? `\n\n${note.trim()}` : ''}`;
    addPersonalNote(text, 'relationship_checkin', partner?.id || null);
    try { sessionStorage.removeItem(DRAFT_KEY); } catch {}
    setSaved(true);
  };

  if (!partner) {
    return (
      <div className="min-h-[100dvh] pb-24">
        <TopNav title="Relationship check-in" backTo="/" />
        <div className="px-4 pt-6">
          <div className="rounded-2xl bg-card border border-border shadow-card p-5 text-center">
            <Heart size={22} className="mx-auto text-primary" aria-hidden="true" />
            <p className="font-display text-base font-semibold mt-2">Add your partner first</p>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
              This check-in is for the person you share your life with. Add them as a connection, and the
              pause will find you here every {cadenceLabel}.
            </p>
            <Button asChild className="mt-4 w-full rounded-xl">
              <Link to="/people">Add a connection</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (saved) {
    return (
      <div className="min-h-[100dvh] pb-24">
        <TopNav title="Relationship check-in" backTo="/" />
        <div className="px-4 pt-6">
          <div className="rounded-2xl bg-card border border-border shadow-card p-6 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
              <Check size={24} aria-hidden="true" />
            </div>
            <p className="font-display text-lg font-semibold mt-3">Thank you for pausing.</p>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              Noticing is how nurturing begins. I&apos;ll bring this back to you in {cadenceLabel} — no
              scorekeeping, just another quiet minute.
            </p>
            <Button asChild variant="outline" className="mt-5 w-full rounded-xl">
              <Link to="/">Back to Home</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] pb-24">
      <TopNav title="Relationship check-in" subtitle={`Every ${cadenceDays} days`} backTo="/" />
      <div className="px-4 pt-2 space-y-4">
        <div className="rounded-2xl bg-card border border-border shadow-card p-5">
          <p className="text-[11px] uppercase tracking-widest text-primary/80 font-semibold">
            A minute for the two of you
          </p>
          <h2 className="font-display text-lg font-semibold mt-1 leading-snug">
            How are you nurturing your relationship with {partnerName}?
          </h2>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed whitespace-pre-line">{prompt}</p>
        </div>

        <div className="rounded-2xl bg-card border border-border shadow-card p-5">
          <p className="text-sm font-medium mb-2.5">Right now, how connected do you feel to {partnerName}?</p>
          <ConnectionRating value={rating} onChange={setRating} />
        </div>

        <div className="rounded-2xl bg-card border border-border shadow-card p-5">
          <label htmlFor="checkin-note" className="text-sm font-medium">
            One way you&apos;d like to nurture it in the next few weeks
            <span className="text-muted-foreground font-normal"> (optional)</span>
          </label>
          <Textarea
            id="checkin-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="A small, ordinary thing counts — a walk together, a question asked without rushing…"
            className="mt-2 min-h-[88px] rounded-xl"
          />
        </div>

        <Button onClick={save} disabled={!rating} className="w-full rounded-xl">
          Save my check-in
        </Button>
        {last && (
          <p className="text-[13px] text-muted-foreground text-center">
            Last check-in: {new Date(last).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>
        )}

        {/* Noticing is the first half. These three open already pointed at the
            partner, so the intention becomes one small step — no lists to
            rebuild and nothing else asking for attention. */}
        <div className="rounded-2xl bg-card border border-border shadow-card p-5">
          <p className="text-sm font-medium">Want to follow through?</p>
          <p className="text-[13px] text-muted-foreground mt-1 leading-relaxed">
            One small, specific step goes further than a good intention. These open with {partnerName} already in mind.
          </p>
          <div className="mt-3 space-y-2">
            <Link
              to={`/add-act?personId=${partner.id}`}
              className="flex items-center gap-3 min-h-[2.75rem] rounded-xl border border-border px-3 hover:border-primary/40 "
            >
              <HandHeart size={18} className="text-primary shrink-0" aria-hidden="true" />
              <span className="flex-1 text-sm font-medium">Add an act of support</span>
              <ChevronRight size={16} className="text-muted-foreground shrink-0" aria-hidden="true" />
            </Link>
            <Link
              to="/prayer"
              className="flex items-center gap-3 min-h-[2.75rem] rounded-xl border border-border px-3 hover:border-primary/40 "
            >
              <Heart size={18} className="text-primary shrink-0" aria-hidden="true" />
              <span className="flex-1 text-sm font-medium">Set a prayer reminder</span>
              <ChevronRight size={16} className="text-muted-foreground shrink-0" aria-hidden="true" />
            </Link>
            <Link
              to="/message-writer"
              className="flex items-center gap-3 min-h-[2.75rem] rounded-xl border border-border px-3 hover:border-primary/40 "
            >
              <MessageCircle size={18} className="text-primary shrink-0" aria-hidden="true" />
              <span className="flex-1 text-sm font-medium">Write them a message</span>
              <ChevronRight size={16} className="text-muted-foreground shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}