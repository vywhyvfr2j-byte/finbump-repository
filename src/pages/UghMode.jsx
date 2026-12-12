import React, { useState } from 'react';
import TopNav from '@/components/TopNav';
import UghModeGame from '@/components/echowords/UghModeGame';
import UghUnpluggedGame from '@/components/echowords/UghUnpluggedGame';

// Two quick word games: the one-word bonus round, and Ugh Unplugged!'s
// list-as-many-as-you-can pattern challenge.
export default function UghMode() {
  const [game, setGame] = useState('ugh');
  return (
    <div className="min-h-[100dvh] bg-background max-w-[440px] mx-auto pb-[calc(5.5rem_+_env(safe-area-inset-bottom))]">
      <TopNav title="Ugh Mode" subtitle="Two quick word games" backTo="/no-ugh" />

      <div className="px-5 mt-1">
        <div className="grid grid-cols-2 gap-1 rounded-full border border-border bg-card p-1" role="tablist">
          {[
            ['ugh', 'Ugh Mode'],
            ['hunt', 'Ugh Unplugged!'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={game === key}
              onClick={() => setGame(key)}
              className={`min-h-[2.5rem] rounded-full text-sm font-medium  ${
                game === key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {game === 'ugh' ? <UghModeGame /> : <UghUnpluggedGame />}
    </div>
  );
}