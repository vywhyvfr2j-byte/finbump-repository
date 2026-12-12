import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ArrowRight } from 'lucide-react';

// The Acts tab does two different jobs — setting a reminder up, and ticking one
// off. This card explains the first one in plain words, with its own colour,
// icon and step chips. The second job is introduced by the tracking list below
// it, so nothing is said twice.
//
// Everything that CREATES an act lives inside this card: the template picker is
// handed in as `children`, so no create affordance is left sitting in the
// tracking half of the page.
export default function CreateVsTrackGuide({ children }) {
  const navigate = useNavigate();

  return (
    <section aria-label="Creating versus tracking an act of support" className="mb-4 space-y-2.5">
      {/* CREATE — setting the reminder up */}
      <div className="rounded-2xl border border-primary/30 bg-primary/10 p-3.5">
        <div className="flex items-start gap-3">
          <span className="shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-card">
            <Plus size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
              Step 1 · Create
            </p>
            <h3 className="font-display text-sm font-semibold leading-tight">
              Create a new act of support
            </h3>
            <p className="text-xs text-muted-foreground mt-1 leading-snug">
              You are building the reminder — who it is for, what you will do, and how often it
              comes back. Nothing gets marked done here.
            </p>
          </div>
        </div>

        <ol className="mt-2.5 grid grid-cols-3 gap-1.5">
          {['Who it is for', 'What you will do', 'How often'].map((step, i) => (
            <li
              key={step}
              className="rounded-lg bg-card/80 border border-primary/20 px-1.5 py-1.5 text-center"
            >
              <span className="block text-[10px] font-bold text-primary leading-none">{i + 1}</span>
              <span className="block text-[10px] leading-tight text-foreground/80 mt-0.5">
                {step}
              </span>
            </li>
          ))}
        </ol>

        {children && (
          <div className="mt-3 pt-3 border-t border-primary/20">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-primary mb-1.5">
              Start from a template
            </p>
            {children}
          </div>
        )}

        <button
          onClick={() => navigate('/add-act')}
          className="w-full min-h-[2.75rem] rounded-xl bg-primary text-primary-foreground text-sm font-medium flex items-center justify-center gap-1.5 hover:bg-primary/90 "
        >
          Create a new act from scratch
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}