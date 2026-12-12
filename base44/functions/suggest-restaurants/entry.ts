import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { checkPremiumEntitlement } from '../../shared/entitlement.ts';
import { checkAiRateLimit } from '../../shared/aiRateLimit.ts';

// Finds real restaurants for a gathering from whatever the host can say about it:
// the neighborhood or address, what the occasion is, how many people are coming,
// the food they want, the budget and any notes that matter — including practical
// asks like outdoor dining or margaritas. Web search is on, so the places named
// are real, currently open, and carry their real Yelp and Google ratings so the
// host can judge them. Nothing is stored here — the host picks from the results
// and the chosen place is saved with the meal.

const FIND_SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'string', description: 'One short sentence on what was searched for and where' },
    center: {
      type: 'object',
      description: 'The search point the options are measured from, so the map can show it',
      properties: {
        lat: { type: 'number', description: 'Latitude of the search point' },
        lng: { type: 'number', description: 'Longitude of the search point' },
      },
      required: ['lat', 'lng'],
    },
    options: {
      type: 'array',
      description: 'Up to four real restaurants, best fit first',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Name of the restaurant' },
          address: { type: 'string', description: 'Full street address' },
          area: { type: 'string', description: 'Neighborhood or district' },
          distance: {
            type: 'string',
            description: 'How far the place is from the search point, e.g. "1.2 mi" — from real map data, never guessed',
          },
          lat: { type: 'number', description: 'Real latitude of this restaurant, from map data' },
          lng: { type: 'number', description: 'Real longitude of this restaurant, from map data' },
          cuisine: { type: 'string', description: 'Food type, e.g. Italian, Thai, Brunch' },
          priceBand: {
            type: 'string',
            description: 'Typical spend per person',
            enum: ['Under $20', '$20–40', '$40–60', '$60–100', 'Flexible'],
          },
          why: { type: 'string', description: 'Two sentences on why this place suits this gathering' },
          goodFor: { type: 'string', description: 'Short note on the crowd or setting it suits, e.g. groups of 8, patio seating' },
          reserveTip: { type: 'string', description: 'How to get a table, e.g. book a week ahead for weekend dinners' },
          yelpRating: {
            type: 'string',
            description: 'Real Yelp star rating out of 5, e.g. "4.5". "Not listed" when Yelp has no rating — never guessed.',
          },
          googleRating: {
            type: 'string',
            description: 'Real Google star rating out of 5, e.g. "4.7". "Not listed" when Google has no rating — never guessed.',
          },
        },
        required: ['name', 'address', 'why', 'lat', 'lng'],
      },
    },
  },
  required: ['options'],
};

function clean(value: unknown, max: number): string {
  return String(value ?? '').trim().slice(0, max);
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Group meals are a premium feature, so finding a place is gated the same way.
    let isPremium = user.role === 'admin';
    if (!isPremium) {
      const entitlement = await checkPremiumEntitlement(base44.asServiceRole, user.id, user.email);
      isPremium = entitlement.isPremium;
      if (!isPremium) return Response.json({ error: 'Premium required' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const area = clean(body.area, 160);
    const address = clean(body.address, 200);
    // "Use my current location" sends coordinates instead of a place name; the
    // model works out which neighborhood they are in from them.
    const lat = Number(body.lat);
    const lng = Number(body.lng);
    const hasCoords =
      Number.isFinite(lat) && Number.isFinite(lng) &&
      Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
    if (!area && !address && !hasCoords) {
      return Response.json({ error: 'Add a location to search around' }, { status: 400 });
    }

    const occasion = clean(body.occasion, 120);
    const notes = clean(body.notes, 300);
    const budget = clean(body.budget, 40);
    const partySize = Math.min(Math.max(Number(body.partySize) || 0, 0), 30);
    const distanceMiles = Math.min(Math.max(Number(body.distanceMiles) || 0, 0), 100);
    const cuisines = (Array.isArray(body.cuisines) ? body.cuisines : [])
      .map((c: any) => clean(c, 40))
      .filter(Boolean)
      .slice(0, 3);
    const dietary = (Array.isArray(body.dietary) ? body.dietary : [])
      .map((d: any) => clean(d, 40))
      .filter(Boolean)
      .slice(0, 6);

    await checkAiRateLimit(base44, user.id, 'restaurant-find', isPremium).then((limit) => {
      if (!limit.allowed) {
        throw Object.assign(new Error(limit.message), { status: 429 });
      }
      return limit;
    });

    const details = [
      area ? `Neighborhood / area: ${area}` : '',
      address ? `Near this address: ${address}` : '',
      hasCoords ? `The diner's current location: latitude ${lat}, longitude ${lng}` : '',
      distanceMiles ? `Search radius: within ${distanceMiles} miles of that point` : '',
      occasion ? `Occasion: ${occasion}` : '',
      partySize ? `How many people: ${partySize}` : '',
      cuisines.length ? `Food they want: ${cuisines.join(', ')}` : '',
      budget ? `Budget per person: ${budget}` : '',
      dietary.length ? `Dietary needs every place must genuinely accommodate: ${dietary.join(', ')}` : '',
      notes ? `Other things that matter: ${notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const prompt = [
      'Someone is choosing where to eat and needs real places to pick from.',
      '',
      'What they told you:',
      details,
      '',
      'Rules:',
      '- Use web search, and recommend only real, currently operating restaurants or cafes.',
      '- Give each one its real street address, and the neighborhood it sits in.',
      '- Give every restaurant its real latitude and longitude from map data, never estimated from the street name, and put the search point itself in "center" so the map can show how far apart they are.',
      '- Put the places closest to the area or address given first. If the area was vague, say what you assumed in the summary.',
      hasCoords
        ? '- The diner gave coordinates rather than a place name: work out which neighborhood and city they are in, and name it in the summary.'
        : '',
      distanceMiles
        ? `- Every suggestion must sit within ${distanceMiles} miles of the point named, measured on a real map. If you had to widen the radius to fill the list, say so in the summary.`
        : '',
      dietary.length
        ? `- Each place must genuinely serve these dietary needs: ${dietary.join(', ')}. Check the menu or reviews, and leave out any place that cannot.`
        : '',
      '- Match the occasion and the group size: a birthday dinner for twelve is not a counter-seat cafe.',
      '- Respect the food type and the budget band they gave.',
      '- For every place you suggest, look up its current Yelp and Google star ratings — search the restaurant by name on Yelp and on Google Maps if that is what it takes. Report the numbers you actually find, like "4.5". Write "Not listed" only when a rating cannot be found at all, and never guess a number. Prefer places rated 4.0 and above, and leave out one that is consistently rated below that.',
      '- "Other things that matter" may be a note written for the group rather than a request: honour any concrete need inside it — outdoor dining, margaritas, a quiet room, a step-free entrance — as a requirement the place must actually meet, and ignore pure pleasantries.',
      '- "why" must be specific — what makes this place right for these people and this occasion.',
      '- Offer up to four options, best fit first, and never more than four.',
      'Return only the JSON object.',
    ]
      .filter(Boolean)
      .join('\n');

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      add_context_from_internet: true,
      model: 'gemini_3_8_flash',
      response_json_schema: FIND_SCHEMA,
    });

    const options = Array.isArray(result?.options) ? result.options.slice(0, 4) : [];
    const center = result?.center;
    return Response.json({
      summary: clean(result?.summary, 300),
      // The search point drives the map's frame; when the model leaves it out
      // the map falls back to the options themselves.
      center:
        Number.isFinite(Number(center?.lat)) && Number.isFinite(Number(center?.lng))
          ? { lat: Number(center.lat), lng: Number(center.lng) }
          : null,
      options,
    });
  } catch (error: any) {
    console.error('suggest-restaurants failed:', error?.message || error);
    return Response.json(
      { error: error?.message || 'Could not find restaurants' },
      { status: error?.status || 500 },
    );
  }
}