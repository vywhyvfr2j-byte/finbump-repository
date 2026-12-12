// The family dashboard's numbers, worked out from the ledgers the server writes:
// PassCredit rows are the seats bought, PassCode rows are the invitations issued
// and the members who redeemed them. Nothing here trusts the browser.
import {
  FAMILY_BASE,
  FAMILY_PER_PERSON,
  familyYourCost,
  familyAnnual,
  seatAnnual,
  money,
} from '@/lib/familyPlans';

const parse = (value) => {
  const d = value ? new Date(value) : null;
  return d && !Number.isNaN(d.getTime()) ? d : null;
};

const fmtDate = (d) =>
  d ? d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : null;

// An annual pass covers its member for a year, a monthly pass for a month.
const coversFrom = (row) => {
  const start = parse(row.usedAt);
  if (!start) return null;
  const end = new Date(start);
  end.setMonth(end.getMonth() + (row.passType === 'monthly' ? 1 : 12));
  return end;
};

const order = (a, b) =>
  (parse(a.usedAt || a.created_date)?.getTime() || 0) -
  (parse(b.usedAt || b.created_date)?.getTime() || 0);

export function buildFamilyModel({ me, credits = [], codes = [] } = {}) {
  const tier = me?.plan === 'basic' ? 'basic' : 'premium';
  const rows = [...credits, ...codes];
  // A seat pack is bought by someone whose own access is already covered, so
  // only the connections are charged. A family purchase also pays the owner's
  // own line, and the first connection at the same rate as the owner.
  const seatPack = rows.some((row) => String(row?.packageId || '').includes('seats'));

  const totalSeats = Math.max(credits.length, codes.length);
  const available = credits.filter((c) => c.status === 'available').length;
  const joined = codes.filter((c) => c.usedBy).sort(order);

  // The first connection pays the base rate, every one after it the lower
  // per-person rate. A seat pack charges every connection the per-person rate.
  const rateAt = (index) => (seatPack || index > 0 ? FAMILY_PER_PERSON[tier] : FAMILY_BASE[tier]);

  const members = joined.map((row, index) => {
    const ends = coversFrom(row);
    return {
      id: row.id,
      name: row.usedByName || row.usedByEmail || 'Member',
      email: row.usedByEmail || '',
      rate: `${money(rateAt(index))}/yr`,
      active: !ends || ends.getTime() > Date.now(),
      joined: fmtDate(parse(row.usedAt)),
      coversUntil: fmtDate(ends),
    };
  });

  const invites = codes
    .filter((row) => !row.usedBy && !row.revokedAt)
    .sort(order)
    .map((row, index) => ({
      id: row.id,
      code: row.code,
      label: row.label || '',
      rate: `${money(rateAt(joined.length + index))}/yr`,
      created: fmtDate(parse(row.created_date)),
    }));

  const ownerRate = seatPack ? 0 : familyYourCost(tier, totalSeats);
  const annual =
    totalSeats > 0 ? (seatPack ? seatAnnual(tier, totalSeats) : familyAnnual(tier, totalSeats)) : 0;

  return {
    hasPlan: totalSeats > 0 || codes.length > 0,
    tier,
    tierLabel: tier === 'premium' ? 'Premium' : 'Basic',
    seatPack,
    lifetime: !!me?.lifetimeTier,
    totalSeats,
    available,
    filled: members.length,
    members,
    invites,
    owner: {
      name: me?.full_name || 'You',
      email: me?.email || '',
      rate: `${money(ownerRate)}/yr`,
      covered: ownerRate === 0,
    },
    annual: money(annual),
    baseRate: `${money(FAMILY_BASE[tier])}/yr`,
    perPerson: `${money(FAMILY_PER_PERSON[tier])}/yr`,
  };
}

const firstNameOf = (name) => (name || '').trim().split(/\s+/)[0] || 'me';

// The seat code rides the link itself, so a lost or truncated message never
// strands the invitation on a page with no way to claim it.
export function inviteLink(code, fromName) {
  return `${window.location.origin}/join?code=${encodeURIComponent(code)}&from=${encodeURIComponent(
    firstNameOf(fromName)
  )}`;
}

export function inviteText(code, fromName) {
  return `Hi — it's ${firstNameOf(
    fromName
  )}. I've covered your FinBump Family Vault seat so we can keep each other's important dates close. Tap to join: ${inviteLink(
    code,
    fromName
  )}`;
}