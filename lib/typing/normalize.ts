/**
 * Visually-equivalent characters that should compare as equal so that the
 * engine doesn't punish a typed straight quote/dash for not matching a
 * typographic one baked into a stored quote.
 */
const CHAR_EQUIVALENTS: Record<string, string> = {
  "’": "'", // ’
  "‘": "'", // ‘
  "‚": "'", // ‚
  "“": '"', // “
  "”": '"', // ”
  "«": '"', // «
  "»": '"', // »
  "–": "-", // –
  "—": "-", // —
};

export function normalizeChar(char: string): string {
  return CHAR_EQUIVALENTS[char] ?? char;
}
