import { describe, expect, it } from 'vitest';
import { sourceLabel } from './source';

describe('sourceLabel', () => {
  it.each([
    ['google', 'Google search'],
    ['reddit', 'Reddit'],
    ['ai', 'AI assistant'],
    ['referral', 'Other site'],
    ['direct', 'Direct / unknown'],
  ])('labels %s as %s', (source, label) => {
    expect(sourceLabel(source)).toBe(label);
  });

  it.each([undefined, null, '', '  '])('shows a missing source (%j) as direct', (source) => {
    expect(sourceLabel(source)).toBe('Direct / unknown');
  });

  it.each(['newsletter', 'chatgpt.com', 'constructor'])('shows %s as it is', (source) => {
    expect(sourceLabel(source)).toBe(source);
  });
});
