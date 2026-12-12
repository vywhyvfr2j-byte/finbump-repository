import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

// A single quiet line under the board: No Ugh is a game for fun. Tapping it
// opens the Terms of Service, where the full disclaimer, copyright and
// trademark text lives (section 20).
export default function NoUghDisclaimer() {
  return (
    <Link
      to="/terms"
      aria-label="No Ugh is just for fun — read our Terms of Service"
      className="flex items-center justify-center gap-1 min-h-[2.75rem] text-[11px] uppercase tracking-widest text-muted-foreground hover:text-foreground "
    >
      Just for fun
      <ChevronRight size={12} aria-hidden="true" />
    </Link>
  );
}