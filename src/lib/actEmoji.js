// Picks a fitting icon for an act from the words in it, so the act form never
// asks the user to choose one. Order matters: the first matching rule wins, so
// the more specific subjects sit above the general ones.
const RULES = [
  [/coffee|espresso|tea\b|latte|cafe/i, '☕'],
  [/soup|broth|sick|flu\b|recover/i, '🍲'],
  [/bake|baking|pie\b|cookie|cake|bread/i, '🥧'],
  [/cook|meal|dinner|lunch|breakfast|recipe|food|dish/i, '🥘'],
  [/dessert|chocolate|choc|sweet|treat/i, '🍫'],
  [/flower|plant|garden|bouquet|tulip/i, '🌸'],
  [/photo|picture|frame|album|camera/i, '📷'],
  [/playlist|song|music|album|sing/i, '🎵'],
  [/book|read|novel|poem|story|inscription/i, '📚'],
  [/postcard|mail|letter|handwritten|note|card\b/i, '✉️'],
  [/call|phone|ring|voice memo|voicemail/i, '📞'],
  [/text|message|dm\b|chat/i, '💬'],
  [/gift|present|surprise|borrowed item|thank-you gift/i, '🎁'],
  [/pray|prayer|bless|faith|scripture|church/i, '🤲'],
  [/candle|remember|memorial|loss|grief|anniversary|passed/i, '🕯️'],
  [/listen|hear them|without fixing|advice/i, '👂'],
  [/walk|hike|exercise|stretch|move/i, '🚶'],
  [/drive|ride|appointment|doctor|hospital|pick them up/i, '🚗'],
  [/babysit|child|kid|school run|nanny/i, '🧸'],
  [/chore|clean|tidy|laundry|errand|help with/i, '🧹'],
  [/celebrate|party|win\b|proud|congrat|graduat/i, '🎉'],
  [/blanket|cozy|warm|sweater|scarf/i, '🧣'],
  [/wine|drink|toast|cheers/i, '🍷'],
  [/hug|thinking of you|care|love|kind/i, '🤍'],
  [/moon|evening|night|bedtime|sleep/i, '🌙'],
  [/morning|sunrise|start the day/i, '🌅'],
];

const FALLBACK = '✨';

export function emojiForAct(name) {
  const text = String(name || '');
  for (const [pattern, emoji] of RULES) {
    if (pattern.test(text)) return emoji;
  }
  return FALLBACK;
}