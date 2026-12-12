// Phase 1 smoke test: proves Jest + ts-jest compile and run TypeScript.
describe('test harness', () => {
  it('runs TypeScript tests', () => {
    const sum = (a: number, b: number): number => a + b;
    expect(sum(2, 3)).toBe(5);
  });
});
