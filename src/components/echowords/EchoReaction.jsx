import React from 'react';

// The game hands a reaction over and clears it again on its own timer. Nothing
// animates here: the word simply appears and goes, so the app never draws its
// own motion across the screen.
export default function EchoReaction({ reaction }) {
  if (!reaction) return null;
  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center px-4"
      aria-live="polite"
    >
      {reaction.kind === 'ugh' && (
        <p className="font-display text-4xl font-semibold text-muted-foreground">Ugh!</p>
      )}
      {reaction.kind === 'nouguh' && (
        <div className="text-center">
          <p className="font-display text-6xl font-bold text-primary whitespace-nowrap">No Ugh!</p>
          {reaction.points > 0 && (
            <p className="mt-1 font-display text-xl font-semibold text-foreground">
              +{reaction.points} points
            </p>
          )}
        </div>
      )}
    </div>
  );
}