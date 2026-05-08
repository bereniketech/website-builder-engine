import { describe, it, expect } from 'vitest';
import { classify } from './classify';
import type { RawInputs } from './types';

describe('classify()', () => {
  it('classifies screenshot as signal A', () => {
    const raw: RawInputs = { screenshot: 'data:image/png;base64,...' };
    const bundle = classify(raw);
    expect(bundle.signals.some(s => s.type === 'A')).toBe(true);
  });

  it('classifies valid URL as signal B', () => {
    const raw: RawInputs = { url: 'https://example.com' };
    const bundle = classify(raw);
    expect(bundle.signals.some(s => s.type === 'B')).toBe(true);
  });

  it('rejects invalid URL and adds to conflictLog', () => {
    const raw: RawInputs = { url: 'not-a-url' };
    const bundle = classify(raw);
    expect(bundle.signals.some(s => s.type === 'B')).toBe(false);
    expect(bundle.conflictLog.length).toBeGreaterThan(0);
  });

  it('classifies brand assets as signal C with confidence 1.0', () => {
    const raw: RawInputs = { hexColor: '#ff0000', fontName: 'Inter' };
    const bundle = classify(raw);
    const c = bundle.signals.find(s => s.type === 'C');
    expect(c).toBeDefined();
    expect(c?.confidence).toBe(1.0);
  });

  it('resolves style mode "luxury" to cinematic', () => {
    const raw: RawInputs = { vibeWords: ['luxury'] };
    const bundle = classify(raw);
    expect(bundle.styleMode).toBe('cinematic');
  });

  it('defaults to standard mode when no vibe words', () => {
    const raw: RawInputs = { businessType: 'restaurant' };
    const bundle = classify(raw);
    expect(bundle.styleMode).toBe('standard');
  });

  it('brand color (C) overrides screenshot color (A)', () => {
    const raw: RawInputs = { screenshot: 'data:...', hexColor: '#123456' };
    const bundle = classify(raw);
    expect(bundle.resolvedBrand.primaryColor).toBe('#123456');
    expect(bundle.conflictLog.length).toBeGreaterThan(0);
  });

  it('classifies vibe words as signal E', () => {
    const raw: RawInputs = { vibeWords: ['minimal', 'modern'] };
    const bundle = classify(raw);
    expect(bundle.signals.some(s => s.type === 'E')).toBe(true);
  });
});
