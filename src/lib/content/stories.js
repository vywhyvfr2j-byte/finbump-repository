// 400 curated true stories — real events with a documented citation each, the
// whole list verified in one place. The passages live in stories.json; this
// module only names them for the rest of the app. Rotates deterministically by
// day-of-year, so zero integration credits are consumed.

import RAW from './stories.json';

export const STORIES = RAW;