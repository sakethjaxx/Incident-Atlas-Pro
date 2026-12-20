/**
 * @pkg/nlp: the one sentence splitter.
 *
 * Splits only where end punctuation is followed by whitespace, so decimals,
 * versions, hosts and percentages ("2.4.1", "99.9%", "db1.example.com") stay
 * whole. The previous per module regex silently DROPPED the start of any
 * sentence containing one of those. No text is ever lost here.
 *
 * @param {string} text
 * @returns {string[]}
 */
export function splitSentences(text) {
  return String(text ?? "").trim().split(/(?<=[.!?])\s+/).filter(Boolean);
}
