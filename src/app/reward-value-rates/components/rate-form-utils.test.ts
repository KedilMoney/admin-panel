import { describe, expect, it } from 'vitest';
import type { RewardRedemptionMode, RewardValueRate } from '@/lib/api/rewardValueRates';
import {
  EMPTY_RATE_FORM,
  NO_MODES_MESSAGE,
  buildSubmitActions,
  ratesToForm,
  validateRateForm,
  type ModeRateFormEntry,
  type RateFormState,
} from './rate-form-utils';

function rate(mode: RewardRedemptionMode, overrides: Partial<RewardValueRate> = {}): RewardValueRate {
  return {
    id: `id-${mode}`,
    bankName: 'Test Bank',
    cardName: 'Test Card',
    mode,
    valuePerPoint: '1',
    minPoints: null,
    isAvailable: true,
    effectiveFrom: '2026-01-01T00:00:00.000Z',
    effectiveTo: null,
    isActive: true,
    source: null,
    ...overrides,
  };
}

function withMode(
  form: RateFormState,
  mode: RewardRedemptionMode,
  changes: Partial<ModeRateFormEntry>
): RateFormState {
  return {
    ...form,
    modes: form.modes.map((entry) => (entry.mode === mode ? { ...entry, ...changes } : entry)),
  };
}

const newForm: RateFormState = { ...EMPTY_RATE_FORM, bankName: 'Test Bank', cardName: 'Test Card' };
const storedNotOffered = rate('DINING', { valuePerPoint: '0', isAvailable: false });

describe('not offered redemption modes', () => {
  it('loads a stored not-offered rate as ticked with blank inputs', () => {
    const entry = ratesToForm([storedNotOffered]).modes.find((row) => row.mode === 'DINING');
    expect(entry).toEqual({
      id: 'id-DINING',
      mode: 'DINING',
      valuePerPoint: '',
      minPoints: '',
      notOffered: true,
    });
  });

  it('creates a card that only has not-offered modes, without a value or minimum', () => {
    const form = withMode(newForm, 'DINING', { notOffered: true });
    expect(validateRateForm(form)).toBeNull();

    const actions = buildSubmitActions(form, false);
    expect(actions).toHaveLength(1);
    expect(actions[0]).toMatchObject({ type: 'create', input: { mode: 'DINING', isAvailable: false } });
    const input = actions[0].type === 'create' ? actions[0].input : {};
    expect(input).not.toHaveProperty('valuePerPoint');
    expect(input).not.toHaveProperty('minPoints');
  });

  it('updates the existing row instead of deleting it or adding a second one', () => {
    const form = withMode(ratesToForm([rate('FLIGHT'), rate('DINING')]), 'DINING', {
      notOffered: true,
      valuePerPoint: '',
    });
    expect(buildSubmitActions(form, true)).toMatchObject([
      { type: 'update', id: 'id-FLIGHT', input: { valuePerPoint: 1, isAvailable: true } },
      { type: 'update', id: 'id-DINING', input: { isAvailable: false } },
    ]);
  });

  it('makes a mode available again with its new value', () => {
    const form = withMode(ratesToForm([storedNotOffered]), 'DINING', {
      notOffered: false,
      valuePerPoint: '0.5',
    });
    expect(buildSubmitActions(form, true)).toMatchObject([
      { type: 'update', id: 'id-DINING', input: { valuePerPoint: 0.5, minPoints: null, isAvailable: true } },
    ]);
  });

  it('deletes the row when it is unticked and left blank', () => {
    const form = withMode(ratesToForm([rate('FLIGHT'), storedNotOffered]), 'DINING', { notOffered: false });
    expect(buildSubmitActions(form, true)).toContainEqual({ type: 'delete', id: 'id-DINING' });
  });

  it('still asks for a mode when nothing is filled or ticked', () => {
    expect(validateRateForm(newForm)).toBe(NO_MODES_MESSAGE);
  });

  it('still checks minimum points on modes that are offered', () => {
    const form = withMode(newForm, 'FLIGHT', { valuePerPoint: '1', minPoints: '1.5' });
    expect(validateRateForm(form)).toContain('minimum points');
  });
});
