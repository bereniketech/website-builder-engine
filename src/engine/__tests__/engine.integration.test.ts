import { describe, it, expect } from 'vitest';
import { classify } from '../classify';
import { buildCssRoot, getFontUrl } from '../modes';
import { selectSlots } from '../slots';
import { assemble } from '../assemble';
import type { DesignSpec } from '../types';

describe('Full Engine Pipeline Integration', () => {
  describe('Standard mode pipeline', () => {
    const bundle = classify({
      businessType: 'gym',
      businessName: 'Iron Peak Fitness',
      vibeWords: ['minimal', 'modern', 'professional'],
      hexColor: '#0ea5e9',
    });

    it('classifies correctly', () => {
      expect(bundle.styleMode).toBe('standard');
      expect(bundle.resolvedBrand.primaryColor).toBe('#0ea5e9');
      expect(bundle.businessContext.type).toBe('gym');
    });

    it('builds correct CSS root with brand override', () => {
      const css = buildCssRoot(bundle.styleMode, bundle.resolvedBrand);
      expect(css).toContain('--color-accent: #0ea5e9');
    });

    it('selects animation slots for standard mode', () => {
      const slots = selectSlots(bundle.styleMode, bundle);
      expect(slots).not.toBeNull();
      expect(slots?.micro).toHaveLength(3);
    });

    it('assemble produces complete HTML', () => {
      const slots = selectSlots(bundle.styleMode, bundle);
      const spec: DesignSpec = {
        mode: bundle.styleMode,
        slots,
        cssRoot: buildCssRoot(bundle.styleMode, bundle.resolvedBrand),
        fontPairing: { heading: 'Inter', body: 'Inter', googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Inter' },
        inputBundle: bundle,
      };
      const rawHtml = '<!DOCTYPE html><html><head><title>Test</title></head><body><nav></nav></body></html>';
      const result = assemble(rawHtml, spec);

      expect(result).toContain('wbe-edit');
      expect(result).toContain('whatsapp-btn');
      expect(result).toContain('gsap.min.js');
    });
  });

  describe('Cinematic mode pipeline', () => {
    const bundle = classify({
      businessType: 'restaurant',
      businessName: 'Maison Laurent',
      vibeWords: ['luxury', 'cinematic', 'elegant'],
    });

    it('classifies as cinematic', () => {
      expect(bundle.styleMode).toBe('cinematic');
    });

    it('builds cinematic CSS root with dark bg', () => {
      const css = buildCssRoot('cinematic', bundle.resolvedBrand);
      expect(css).toContain('--color-bg: #0a0a0a');
      expect(css).toContain('--grain-opacity');
    });
  });

  describe('Neo-Brutalist mode pipeline', () => {
    const bundle = classify({
      businessType: 'photography',
      vibeWords: ['brutal', 'raw', 'bold'],
    });

    it('classifies as neo-brutalist', () => {
      expect(bundle.styleMode).toBe('neo-brutalist');
    });

    it('selectSlots returns null for neo-brutalist', () => {
      const slots = selectSlots('neo-brutalist', bundle);
      expect(slots).toBeNull();
    });

    it('assemble does not inject GSAP for neo-brutalist', () => {
      const spec: DesignSpec = {
        mode: 'neo-brutalist',
        slots: null,
        cssRoot: buildCssRoot('neo-brutalist', {}),
        fontPairing: { heading: 'Space Grotesk', body: 'Space Grotesk', googleFontsUrl: '' },
        inputBundle: bundle,
      };
      const rawHtml = '<!DOCTYPE html><html><head></head><body></body></html>';
      const result = assemble(rawHtml, spec);
      expect(result).not.toContain('gsap.min.js');
    });
  });

  describe('Conflict resolution', () => {
    it('Brand color (C) overrides vibe-derived accent', () => {
      const bundle = classify({
        hexColor: '#ff0000',
        vibeWords: ['luxury'],
      });
      const css = buildCssRoot(bundle.styleMode, bundle.resolvedBrand);
      expect(css).toContain('--color-accent: #ff0000');
    });

    it('Invalid URL is rejected and logged', () => {
      const bundle = classify({ url: 'not-a-url' });
      expect(bundle.signals.some(s => s.type === 'B')).toBe(false);
      expect(bundle.conflictLog.length).toBeGreaterThan(0);
    });
  });

  describe('getFontUrl', () => {
    it('returns custom font URL when brand font specified', () => {
      const url = getFontUrl('standard', { fontHeading: 'Roboto' });
      expect(url).toContain('Roboto');
    });
  });
});
