/**
 * Escapes special regular expression characters in user-provided search text
 * to prevent ReDoS and unintended regex interpretation.
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { escapeRegex };
