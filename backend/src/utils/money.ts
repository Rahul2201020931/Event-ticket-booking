/** Rounds to whole cents, avoiding float artefacts such as 49.99 * 3 = 149.96999999999997. */
export const roundToCents = (amount: number): number => Math.round(amount * 100) / 100;
