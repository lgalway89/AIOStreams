// Takes scores out of text. The same rules as sports-hub's hub/spoilers.py and the Apple TV
// app's SportsSpoilers.swift; tests/score_vectors.json holds all three to them.

const DASH = '[-\\u2010-\\u2015\\u2212]';
// No lookbehind, which older TV web views lack: what comes before is captured and put back.
const SCORE = new RegExp(
  `(^|[^\\d:.,/\\-\\u2013\\u2014])(\\(?\\b\\d{1,3}\\s?${DASH}\\s?\\d{1,3}\\b\\)?)(?![:.,/]?\\d)(?!\\s?${DASH}\\s?\\d)`,
  'gu'
);
/** Numbers in pairs that aren't scores: "Episodes 1-3", "Under 18-21". */
const NOT_AFTER =
  /\b(episodes?|eps?|parts?|days?|weeks?|matchdays?|rounds?|season|series|ages?|aged|under|top|chapters?|stages?|legs?|holes?|laps?|formation|channels?|numbers?|nos?)\.?\s*$/i;
const NEVER = new Set(['24-7', '50-50', '9-5']);

export function hideScores(text: string): string {
  return text.replace(
    SCORE,
    (whole: string, lead: string, score: string, offset: number) => {
      const before = text.slice(0, offset) + lead;
      const after = text.slice(offset + whole.length);
      if (
        NEVER.has((score.match(/\d+/g) ?? []).join('-')) ||
        NOT_AFTER.test(before)
      )
        return whole;
      // Between two names it reads "v"; elsewhere it goes.
      const named =
        /\p{L}\)?\s*$/u.test(before) &&
        /^\s*\(?\p{L}/u.test(after) &&
        before.endsWith(' ') &&
        after.startsWith(' ');
      return lead + (named ? 'v' : '\u2022-\u2022');
    }
  );
}
