export const RELATIONS = [
  { key: 'partner', label: 'Partner', singular: 'partner', emoji: '💍' },
  { key: 'kids', label: 'Kids', singular: 'kid', emoji: '🧒' },
  { key: 'grandkids', label: 'Grandkids', singular: 'grandchild', emoji: '👶' },
  { key: 'siblings', label: 'Siblings', singular: 'sibling', emoji: '🧑‍🤝‍🧑' },
  { key: 'parents', label: 'Parents', singular: 'parent', emoji: '👴' },
  { key: 'other', label: 'Other', singular: 'loved one', emoji: '🙂' },
];

const RELATION_TOKENS = [
  ['partner', ['partner', 'spouse', 'husband', 'wife']],
  ['grandkids', ['grand']],
  ['kids', ['kid', 'child', 'son', 'daughter']],
  ['siblings', ['sibling', 'brother', 'sister']],
  ['parents', ['parent', 'mother', 'father', 'mom', 'dad']],
];

// Classify a freeform relation string (from a Person record) into one of the
// standard RELATIONS categories, used to tailor AI messages and gift ideas.
// Admins can read every account's contacts, so a plain Person list is not the
// signed-in user's own circle. Anything that treats people as "mine" — the
// partner, the greeting, a default contact — filters through here first.
export function ownPeople(people, accountId) {
  if (!accountId) return people || [];
  return (people || []).filter((p) => !p.created_by_id || p.created_by_id === accountId);
}

export function classifyRelation(relation) {
  const r = (relation || '').toLowerCase().trim();
  if (!r) return 'other';
  for (const [key, tokens] of RELATION_TOKENS) {
    if (tokens.some((t) => r.includes(t))) return key;
  }
  return 'other';
}

export const DATE_TYPES = [
  { key: 'birthday', label: 'Birthday', emoji: '🎂' },
  { key: 'anniversary', label: 'Anniversary', emoji: '💍' },
];

export function sortPeopleForPicker(people) {
  return [...people].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
}

// First and last initial, for a contact's avatar when they have no photo — so
// two friends who share a first name still look different at a glance.
export function personInitials(person) {
  const parts = [person?.name, person?.lastName].filter(Boolean).join(' ').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0].charAt(0) + (parts.length > 1 ? parts[parts.length - 1].charAt(0) : '')).toUpperCase();
}

// What to call a contact: their preferred name if they have one, otherwise the
// first and last name together.
export function personFullName(person) {
  if (!person) return '';
  return (person.preferredName || '').trim() || [person.name, person.lastName].filter(Boolean).join(' ').trim();
}

// The partner/spouse is the default contact wherever the user has to pick who
// something is for — most support acts, gifts, cards and care reminders are
// for them. Returns '' when no partner is saved, so callers fall back to their
// own default (first contact, "general", or nothing).
export function defaultPersonId(people = []) {
  const partner = (people || []).find((p) => classifyRelation(p.relation) === 'partner');
  return partner?.id || '';
}

export function sortPetsForPicker(pets) {
  return [...pets].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
}

// Sentinel ownerId used when a pet belongs to the user themself (not one of
// their connections). Stored on Pet.ownerId and resolved back to "Me".
export const SELF_OWNER_ID = 'self';

// Build the full owner picker list: the user themself first, then every
// connection (which already includes the partner Person) sorted alphabetically.
// `myName` is the logged-in user's own name (from auth), not the partner's.
export function buildOwnerOptions(people, myName) {
  const self = { id: SELF_OWNER_ID, label: (myName || '').trim() || 'Me' };
  const connections = sortPeopleForPicker(people).map((p) => ({
    id: p.id,
    label: p.preferredName || p.name,
  }));
  return [self, ...connections];
}

// Resolve an ownerId (real Person id or SELF_OWNER_ID) to a display name.
export function ownerDisplayName(ownerId, people, myName) {
  if (!ownerId) return '';
  if (ownerId === SELF_OWNER_ID) {
    return (myName || '').trim() || 'Me';
  }
  const p = people.find((x) => x.id === ownerId);
  return p?.preferredName || p?.name || '';
}

// Month and day of a stored date, whether it carries a year ("YYYY-MM-DD") or
// not ("MM-DD"). A connection's birthday may be known without the year.
export function parseMonthDay(dateStr) {
  if (!dateStr) return null;
  const parts = String(dateStr).split('-').map(Number);
  const [m, d] = parts.length === 3 ? [parts[1], parts[2]] : parts.length === 2 ? parts : [];
  if (!m || !d) return null;
  return { month: m, day: d };
}

export function nextOccurrence(dateStr) {
  const md = parseMonthDay(dateStr);
  if (!md) return null;
  const now = new Date();
  let next = new Date(now.getFullYear(), md.month - 1, md.day);
  if (next < now) next = new Date(now.getFullYear() + 1, md.month - 1, md.day);
  return next.toISOString();
}