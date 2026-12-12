/**
 * Escapes regex metacharacters so user input is matched literally.
 * Without this, a search such as ".*" would match everything, and a crafted
 * pattern could trigger catastrophic backtracking (ReDoS) in the database.
 */
export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}
