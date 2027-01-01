import React from 'react';

// Three short steps, so the person knows exactly what is left to do: sign in,
// the seat applies itself, then setup asks a few questions and they are in.
const STEPS = [
  {
    title: 'Create your account',
    detail: 'Google, Apple, or an email and password. Use any address you like — the seat belongs to whichever account you sign in with.',
  },
  {
    title: 'Your seat turns on by itself',
    detail: 'You come back to this page, the code is applied, and nothing is charged. No card, ever.',
  },
  {
    title: 'Finish setup, about two minutes',
    detail: 'Your name, the people you care about, and a first act of kindness. Everything can be changed later.',
  },
];

export default function JoinSteps() {
  return (
    <section aria-labelledby="join-steps" className="rounded-2xl border border-border bg-card p-4 text-left">
      <p id="join-steps" className="text-sm font-semibold">
        Finishing your setup
      </p>
      <ol className="mt-3 space-y-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex items-start gap-3">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-semibold shrink-0">
              {index + 1}
            </span>
            <div>
              <p className="text-[13px] font-medium leading-snug">{step.title}</p>
              <p className="text-[13px] text-muted-foreground leading-snug mt-0.5">{step.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}