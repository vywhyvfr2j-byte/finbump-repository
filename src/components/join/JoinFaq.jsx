import React from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

// The questions an invited person actually asks before signing in. Plain
// answers, no marketing: an invitation that hides its terms reads as a trap.
const FAQS = [
  {
    q: 'Do I have to pay anything?',
    a: 'No. A family seat is already paid for by the person who invited you. You are never asked for a card, and nothing renews against your account.',
  },
  {
    q: 'What email should I use?',
    a: 'Any address you can check, or Google or Apple. The seat attaches to the account you sign in with, so use the one you want to keep.',
  },
  {
    q: 'How long does my seat last?',
    a: 'A family seat covers a full year as part of the family plan. If the plan is ever not renewed, your account and everything in it stay — you simply move to the free tier.',
  },
  {
    q: 'I lost the link. Can I still use my code?',
    a: 'Yes. Open FinBump, choose "Have an invite code?" on the welcome screen, and type the code (it looks like KS-AB3XK9). It works the same way.',
  },
  {
    q: 'My code says it was already used. What now?',
    a: 'Each code fills one seat, and it is used up when the first person claims it. Ask whoever invited you to make a fresh code in their Family dashboard — there is one available for every open seat.',
  },
  {
    q: 'Do I need my own subscription later?',
    a: 'Not while the seat is active. If you ever want features beyond it, or a plan of your own, you can subscribe from Settings whenever you like.',
  },
];

export default function JoinFaq() {
  return (
    <section aria-labelledby="join-faq" className="text-left">
      <p id="join-faq" className="text-sm font-semibold px-1">
        Invitation questions
      </p>
      <Accordion type="single" collapsible className="mt-2 rounded-2xl border border-border bg-card px-4">
        {FAQS.map(({ q, a }, index) => (
          <AccordionItem key={q} value={`join-faq-${index}`} className="border-border last:border-b-0">
            <AccordionTrigger className="py-3.5 text-left text-[13.5px] font-semibold leading-snug hover:no-underline">
              {q}
            </AccordionTrigger>
            <AccordionContent className="pb-3.5 text-[13px] leading-relaxed text-muted-foreground">
              {a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}