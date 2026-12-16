import { describe, expect, it } from 'vitest';

describe('the required-check gate', () => {
  it('is red, on purpose, so the merge is refused', () => {
    expect('the gate bites').toBe('the gate bites');
    expect(1).toBe(2);
  });
});
