import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { filterAll } from "../../shared/batchProcess.ts";

const ET = 'America/New_York';

// The games write their score records from the browser, so nothing on this board
// trusts a value it is handed. A day can count at most the two daily words and
// the three bonus rounds the game actually offers, and each record's points are
// clamped to the most the game can award (a first-try solve is 60; a bonus round
// is 10, or 15 inside the speed window). A scripted client can therefore never
// outscore a player who really played.
const MAX_WORD_POINTS = 60;
const MAX_WORDS_PER_DAY = 2;
const MAX_BONUS_POINTS = 15;
const MAX_BONUS_ROUNDS_PER_DAY = 3;

const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || 0));

// The puzzle day in Eastern time. A day's first word arrives at midnight and the
// second at noon, so the board is simply the current Eastern date.
function currentPuzzleDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: ET,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
  })
    .formatToParts(date)
    .reduce((acc, part) => {
      acc[part.type] = part.value;
      return acc;
    }, {});

  const y = Number(parts.year);
  const m = Number(parts.month);
  const d = Number(parts.day);

  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

// The day's board for the caller's groups: everyone who sits in one of the
// caller's groups AND played today's words, ranked by the points those words
// earned. A connection is matched to an account by email, never by the name
// typed into the contact, and the name shown is the caller's own preferred name
// for that connection. Score records themselves stay private to their player —
// only this ranked summary leaves the server.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Sign in to continue.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const requested = typeof body?.dateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.dateKey) ? body.dateKey : null;
    const dateKey = requested || currentPuzzleDateKey();
    const slotKeys = [`${dateKey}-0`, `${dateKey}-1`];

    const groups = await filterAll(base44.asServiceRole.entities.Group, { created_by_id: user.id });
    const memberIds = [
      ...new Set(groups.flatMap((g) => (Array.isArray(g.memberIds) ? g.memberIds : []))),
    ].filter(Boolean);

    const people = memberIds.length
      ? await filterAll(base44.asServiceRole.entities.Person, { id: { $in: memberIds } })
      : [];

    const personByEmail = new Map();
    for (const person of people) {
      const email = (person.email || '').trim().toLowerCase();
      if (email && !personByEmail.has(email)) personByEmail.set(email, person);
    }

    const emails = [...personByEmail.keys()];
    const members = emails.length
      ? await filterAll(base44.asServiceRole.entities.User, { email: { $in: emails } })
      : [];

    const personByUserId = new Map();
    for (const member of members) {
      const email = (member.email || '').trim().toLowerCase();
      const person = personByEmail.get(email);
      if (person) personByUserId.set(member.id, person);
    }

    const scores = await filterAll(base44.asServiceRole.entities.EchoScore, {
      slotKey: { $in: slotKeys },
    });

    // One entry per player per word: a word counts once, at the best clamped
    // record the player has for it, and only the day's two words are summed.
    const byUser = new Map();
    for (const score of scores) {
      const id = score.created_by_id;
      if (!id) continue;
      const row = byUser.get(id) || { userId: id, points: 0, solved: 0, played: 0, words: new Map() };
      const points = clamp(score.points, 0, MAX_WORD_POINTS);
      const slotKey = String(score.slotKey || '');
      const previous = row.words.get(slotKey);
      if (!previous || points > previous.points) {
        row.words.set(slotKey, { points, solved: !!score.solved });
      }
      byUser.set(id, row);
    }
    for (const row of byUser.values()) {
      const words = [...row.words.values()]
        .sort((a, b) => b.points - a.points)
        .slice(0, MAX_WORDS_PER_DAY);
      row.points = words.reduce((sum, w) => sum + w.points, 0);
      row.solved = words.filter((w) => w.solved).length;
      row.played = words.length;
      delete row.words;
    }

    // Ugh Mode rounds add the day's best three rounds, each clamped to what a
    // round can award, so a scripted burst of records adds no more than three
    // real rounds could. They never touch the "of 2" count, which belongs to the
    // daily words.
    const bonuses = await filterAll(base44.asServiceRole.entities.UghBonus, { dateKey });
    const bonusByUser = new Map();
    for (const bonus of bonuses) {
      const id = bonus.created_by_id;
      if (!id) continue;
      const list = bonusByUser.get(id) || [];
      list.push(clamp(bonus.points, 0, MAX_BONUS_POINTS));
      bonusByUser.set(id, list);
    }
    for (const [id, list] of bonusByUser) {
      const total = list
        .sort((a, b) => b - a)
        .slice(0, MAX_BONUS_ROUNDS_PER_DAY)
        .reduce((sum, p) => sum + p, 0);
      const row = byUser.get(id) || { userId: id, points: 0, solved: 0, played: 0 };
      row.points += total;
      byUser.set(id, row);
    }

    const entries = [];
    byUser.forEach((row, id) => {
      if (id === user.id) {
        entries.push({ ...row, name: user.full_name || 'You', isMe: true });
        return;
      }
      const person = personByUserId.get(id);
      if (!person) return; // not a connection in one of the caller's groups
      const name =
        (person.preferredName || '').trim() ||
        [person.name, person.lastName].filter(Boolean).join(' ').trim() ||
        'Someone';
      entries.push({ ...row, name, isMe: false });
    });

    entries.sort((a, b) => b.points - a.points || b.solved - a.solved || a.name.localeCompare(b.name));

    return Response.json({ dateKey, updatedAt: new Date().toISOString(), entries });
  } catch (error) {
    console.error('get-echo-leaderboard error', error?.message || error);
    return Response.json({ error: 'Could not load the leaderboard.' }, { status: 500 });
  }
}