import { describe, it, expect } from 'vitest';
import { assemble } from './assemble';
import type { DesignSpec, InputBundle } from './types';

const mockBundle: InputBundle = {
  signals: [], styleMode: 'standard', conflictLog: [],
  rawInputs: {}, resolvedBrand: {}, businessContext: { type: 'restaurant' },
  i18n: { locale: 'en-US', language: 'en', direction: 'ltr', ogLocale: 'en_US' },
};

const mockSpec: DesignSpec = {
  mode: 'standard',
  slots: { hero: 'text-mask', body: 'sticky-cards', ambient: 'mesh-gradient', micro: ['magnetic-buttons', 'spotlight-border', 'odometer-stats'] },
  cssRoot: ':root { --color-bg: #fff; }',
  fontPairing: { heading: 'Inter', body: 'Inter', googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Inter' },
  inputBundle: mockBundle,
};

const rawHtml = `<!DOCTYPE html><html><head><title>Test</title></head><body><nav></nav><section class="hero"></section></body></html>`;

describe('assemble()', () => {
  it('returns HTML starting with <!DOCTYPE html>', () => {
    const result = assemble(rawHtml, mockSpec);
    expect(result.toLowerCase()).toMatch(/^<!doctype html>/);
  });

  it('injects GSAP script tags before </body>', () => {
    const result = assemble(rawHtml, mockSpec);
    expect(result).toContain('gsap.min.js');
  });

  it('injects inline edit script', () => {
    const result = assemble(rawHtml, mockSpec);
    expect(result).toContain('wbe-edit');
    expect(result).toContain('WBE_TOGGLE_EDIT');
  });

  it('injects WhatsApp button when missing', () => {
    const result = assemble(rawHtml, mockSpec);
    expect(result).toContain('whatsapp-btn');
    expect(result).toContain('wa.me');
  });

  it('does not inject WhatsApp button when already present', () => {
    const htmlWithWA = rawHtml.replace('</body>', '<a href="https://wa.me/123" class="whatsapp-btn"></a></body>');
    const result = assemble(htmlWithWA, mockSpec);
    const count = (result.match(/whatsapp-btn/g) ?? []).length;
    expect(count).toBe(1);
  });

  it('no GSAP injected for neo-brutalist mode', () => {
    const brutalSpec = { ...mockSpec, mode: 'neo-brutalist' as const, slots: null };
    const result = assemble(rawHtml, brutalSpec);
    expect(result).not.toContain('gsap.min.js');
  });
});
