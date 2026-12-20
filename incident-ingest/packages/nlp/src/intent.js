/**
 * @pkg/nlp: what a question asks for, and who it is about.
 * Shared by retrieval and answering so the two can never disagree.
 */

// First match wins. Leading question words are the strongest signal, so "Why did
// X fail after it recovered?" asks for a cause and "What fixed the root cause?" for a fix.
const INTENT_RULES = [
  ["impact", /\bhow (long|many|much)\b|\bwhat (percentage|fraction|share)\b/],
  ["rootcause", /^\s*why\b|\bwhat (\w+ ){0,3}(caused|triggered|led to)\b/],
  ["fix", /\b(fix\w*|resolv\w*|resolution|mitigat\w*|remediat\w*|prevent\w*|recover(ed)?|roll(ed)? ?back|rollback|corrective|implement(ed)?)\b/],
  ["rootcause", /\b(root ?causes?|caus(e|es|ed|ing)|why|trigger\w*|underlying|reasons?)\b/],
  ["timeline", /^\s*when\b|\bwhat time\b|\btimeline\b|\b(sequence|order) of events\b/],
  ["impact", /\b(impact\w*|affect\w*|effects?|outage|downtime|duration|unavailab\w*|customers?|users?)\b/],
];

/**
 * @param {string} question
 * @returns {"impact"|"rootcause"|"fix"|"timeline"|null}
 */
export function detectSectionIntent(question) {
  const q = String(question ?? "").toLowerCase();
  return INTENT_RULES.find(([, pattern]) => pattern.test(q))?.[0] ?? null;
}

const NOT_NAMES = new Set(
  ("january february march april may june july august september october november december " +
    "monday tuesday wednesday thursday friday saturday sunday christmas eve new year utc pst est " +
    "what why when who which where how did do does is are was were the a an in on of for and or tell " +
    "show give list describe explain compare summarize i we us it").split(" ")
);

/**
 * Proper names in a question, lowercased ("Why did the Zoom API fail?" gives ["zoom"]).
 * All caps tokens are skipped: they are usually generic acronyms such as API or DNS.
 *
 * @param {string} question
 * @returns {string[]}
 */
export function extractNames(question) {
  const words = String(question ?? "").match(/[A-Za-z][A-Za-z0-9.-]*[A-Za-z0-9]/g) ?? [];
  return [
    ...new Set(
      words
        .filter((word, index) => /^[A-Z]/.test(word) && /[a-z]/.test(word) && (index > 0 || /[A-Z].*[A-Z]/.test(word)))
        .map((word) => word.toLowerCase())
        .filter((word) => !NOT_NAMES.has(word))
    ),
  ];
}
