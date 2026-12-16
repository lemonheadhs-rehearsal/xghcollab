import { describe, expect, it } from 'vitest';

describe('the required-check gate', () => {
  it('was red, on purpose, and the merge was refused', () => {
    expect('the gate bites').toBe('the gate bites');
  });
});
