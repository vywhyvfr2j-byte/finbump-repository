import React from 'react';
import { BookOpen } from 'lucide-react';
import { useKeepsake } from '@/lib/keepsakeStore';

// The verse of the day, on the page the user opens each morning. Until now the
// daily scripture only existed as a row in the notification sheet, where it was
// easy to miss and disappeared the moment the feed was cleared — so a member
// with "Daily scripture" switched on could go a whole day without seeing one.
// This shows the same picked verse (useDailyEncouragement fills it once a day)
// and hides itself when the member has the verse switched off or no tradition.
export default function DailyVerseCard() {
  const { settings, dailyEncouragementContent } = useKeepsake();
  const verse = dailyEncouragementContent?.scripture;
  if (!settings.dailyEncouragement || settings.encouragementScripture === false || !verse) return null;

  return (
    <section className="px-5 mt-3" aria-label="Scripture of the day">
      <div className="rounded-2xl border border-border bg-card px-4 py-3.5 shadow-card">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <BookOpen size={13} aria-hidden="true" />
          Scripture of the day
        </p>
        <p className="mt-1.5 font-display text-[15px] leading-snug text-foreground">{verse}</p>
        {dailyEncouragementContent?.scriptureExplanation && (
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            {dailyEncouragementContent.scriptureExplanation}
          </p>
        )}
      </div>
    </section>
  );
}