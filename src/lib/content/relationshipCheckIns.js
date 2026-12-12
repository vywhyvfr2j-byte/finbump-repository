// Relationship check-in prompts.
//
// Every three weeks the app asks the user to pause for a minute and look at how
// they are nurturing their partnership — and whether they are fully present in
// it. The prompts are written to feel like a warm invitation rather than a
// performance review: they ask, they never grade, and they always leave the
// answer with the user. They rotate so the same words are never repeated two
// check-ins in a row.

export const RELATIONSHIP_CHECK_IN_DAYS = 21;

// How often the invitation may return. Three weeks is the default and the
// shortest the app offers; a user can stretch the pause out to three months so
// it stays a quiet invitation rather than another thing on a calendar.
export const CHECK_IN_CADENCE_OPTIONS = [
  { value: 21, label: 'Every 3 weeks (default)' },
  { value: 30, label: 'Every 30 days' },
  { value: 45, label: 'Every 6 weeks' },
  { value: 60, label: 'Every 2 months' },
  { value: 90, label: 'Every 3 months' },
];

// Only a cadence the app offers is honoured; anything else falls back to the
// default, so a stale or hand-edited value can never make the nudge nag.
export function resolveCheckInDays(days) {
  const n = Number(days);
  return CHECK_IN_CADENCE_OPTIONS.some((o) => o.value === n) ? n : RELATIONSHIP_CHECK_IN_DAYS;
}

// The chosen cadence in words, for the reminder copy and the page.
export function checkInCadenceLabel(days) {
  const n = resolveCheckInDays(days);
  if (n === 30) return 'a month';
  if (n === 45) return 'six weeks';
  if (n === 60) return 'two months';
  if (n === 90) return 'three months';
  return 'three weeks';
}

export const CHECK_IN_PROMPTS = [
  'Set aside one quiet minute. Think about the small, ordinary ways you have been nurturing this relationship lately — the check-ins, the patience, the little acts of care.\n\nThen ask yourself honestly: when you are together, are you fully present, or is part of you somewhere else? There is no right answer here. Just notice.',
  'Take a breath and bring them to mind. What have you done in the last few weeks to build this relationship rather than simply maintain it? Where have you shown up well, and where would you like to try again?\n\nBeing present is a practice, not a perfect record.',
  'One minute, just for the two of you. Consider how you have been tending this relationship — not what you meant to do, but what you actually did.\n\nAre you listening fully, or waiting to speak? Whatever you find, meet it with kindness.',
  'Think back over the time since your last check-in. What made them feel close to you? What might have made them feel a little far away?\n\nNaming both is how a relationship stays honest and warm.',
  'Pause and check in with yourself. Are you showing up as the partner you want to be — present, curious, generous? Or has the busyness of life been crowding the two of you out?\n\nA minute of honesty now can change the tone of the whole week.',
  'Bring them to mind and notice how you feel. What is one way you have nurtured this relationship recently that you are proud of?\n\nAnd what is one small thing you could offer in the next few days to make them feel chosen? Being fully present is a gift only you can give.',
];

// Rotates by how many check-ins the user has already saved, so each cycle opens
// on different words than the last one.
export function pickCheckInPrompt(checkInCount = 0) {
  const i = Math.abs(Number(checkInCount) || 0) % CHECK_IN_PROMPTS.length;
  return CHECK_IN_PROMPTS[i];
}

// How connected the user felt, in their own terms — used on the scale and in the
// saved note so a later look back reads as words, not just a number.
export const CONNECTION_LEVELS = [
  { value: 1, label: 'Distant' },
  { value: 2, label: 'Stretched thin' },
  { value: 3, label: 'Steady' },
  { value: 4, label: 'Close' },
  { value: 5, label: 'Deeply connected' },
];