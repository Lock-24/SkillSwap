/**
 * Formats credit count with singular/plural label.
 */
export function formatCredits(amount) {
  const num = Number(amount || 0);
  return `${num} ${Math.abs(num) === 1 ? 'credit' : 'credits'}`;
}

/**
 * Formats signed credit delta for ledger display (+3 / -3).
 */
export function formatSignedCredits(amount) {
  const num = Number(amount || 0);
  if (num > 0) return `+${num}`;
  return `${num}`;
}

/**
 * Formats duration in minutes.
 */
export function formatDuration(minutes) {
  return `${minutes} min`;
}
