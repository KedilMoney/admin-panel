const SOURCE_LABELS = new Map([
  ['google', 'Google search'],
  ['reddit', 'Reddit'],
  ['ai', 'AI assistant'],
  ['referral', 'Other site'],
  ['direct', 'Direct / unknown'],
]);

/** Campaign sources (utm_source) have no fixed list, so unknown values show as they are. */
export function sourceLabel(source: string | null | undefined): string {
  const value = source?.trim() || 'direct';
  return SOURCE_LABELS.get(value) ?? value;
}
