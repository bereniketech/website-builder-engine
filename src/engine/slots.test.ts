import { describe, it, expect } from 'vitest';
import { selectSlots } from './slots';
import type { InputBundle } from './types';

const mockBundle: InputBundle = {
  signals: [],
  styleMode: 'standard',
  conflictLog: [],
  rawInputs: { businessType: 'restaurant', vibeWords: ['luxury'] },
  resolvedBrand: {},
  businessContext: { type: 'restaurant' },
  i18n: { locale: 'en-US', language: 'en', direction: 'ltr', ogLocale: 'en_US' },
};

describe('selectSlots()', () => {
  it('returns null for neo-brutalist mode', () => {
    expect(selectSlots('neo-brutalist', mockBundle)).toBeNull();
  });

  it('returns AnimationSlots for standard mode', () => {
    const slots = selectSlots('standard', mockBundle);
    expect(slots).not.toBeNull();
    expect(slots?.micro).toEqual(['magnetic-buttons', 'spotlight-border', 'odometer-stats']);
  });

  it('returns AnimationSlots for cinematic mode', () => {
    const slots = selectSlots('cinematic', mockBundle);
    expect(slots?.hero).toBeDefined();
    expect(slots?.body).toBeDefined();
    expect(slots?.ambient).toBeDefined();
  });

  it('is deterministic — same input produces same slots', () => {
    const slots1 = selectSlots('cinematic', mockBundle);
    const slots2 = selectSlots('cinematic', mockBundle);
    expect(slots1?.hero).toBe(slots2?.hero);
    expect(slots1?.body).toBe(slots2?.body);
  });

  it('micro is always the 3 fixed animations', () => {
    const slots = selectSlots('standard', mockBundle);
    expect(slots?.micro).toContain('magnetic-buttons');
    expect(slots?.micro).toContain('spotlight-border');
    expect(slots?.micro).toContain('odometer-stats');
  });
});
