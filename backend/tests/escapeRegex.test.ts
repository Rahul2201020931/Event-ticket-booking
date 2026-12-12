import { escapeRegex } from '../src/utils/escapeRegex';

describe('escapeRegex', () => {
  it('escapes every regex metacharacter so the input matches literally', () => {
    const special = '.*+?^${}()|[]\\/';
    const regex = new RegExp(escapeRegex(special));

    expect(regex.test(`before ${special} after`)).toBe(true);
    expect(regex.test('anything else')).toBe(false);
  });

  it('leaves ordinary text unchanged', () => {
    expect(escapeRegex('Rock Night 2027')).toBe('Rock Night 2027');
  });
});
