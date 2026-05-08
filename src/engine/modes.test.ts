import { describe, it, expect } from 'vitest';
import { buildCssRoot, MODE_SUPPORTS_GSAP, getFontUrl } from './modes';
import type { ResolvedBrand } from './types';

describe('buildCssRoot()', () => {
  it('generates valid :root block for standard mode', () => {
    const css = buildCssRoot('standard', {});
    expect(css).toContain(':root {');
    expect(css).toContain('--color-bg: #ffffff');
    expect(css).toContain('--color-accent: #3b82f6');
  });

  it('generates valid :root block for cinematic mode', () => {
    const css = buildCssRoot('cinematic', {});
    expect(css).toContain('--color-bg: #0a0a0a');
    expect(css).toContain('--grain-opacity');
  });

  it('generates valid :root block for neo-brutalist mode', () => {
    const css = buildCssRoot('neo-brutalist', {});
    expect(css).toContain('--border: 3px solid #000000');
    expect(css).toContain('--radius: 0px');
  });

  it('applies brand primaryColor as --color-accent override', () => {
    const brand: ResolvedBrand = { primaryColor: '#ff0000' };
    const css = buildCssRoot('standard', brand);
    expect(css).toContain('--color-accent: #ff0000');
    expect(css).not.toContain('--color-accent: #3b82f6');
  });

  it('applies brand fontHeading override', () => {
    const brand: ResolvedBrand = { fontHeading: 'Roboto' };
    const css = buildCssRoot('standard', brand);
    expect(css).toContain("--font-heading: 'Roboto'");
  });
});

describe('MODE_SUPPORTS_GSAP', () => {
  it('neo-brutalist does not support GSAP', () => {
    expect(MODE_SUPPORTS_GSAP['neo-brutalist']).toBe(false);
  });
  it('cinematic supports GSAP', () => {
    expect(MODE_SUPPORTS_GSAP['cinematic']).toBe(true);
  });
});

describe('getFontUrl()', () => {
  it('returns default Google Fonts URL for standard mode without brand', () => {
    const url = getFontUrl('standard', {});
    expect(url).toContain('fonts.googleapis.com');
    expect(url).toContain('Inter');
  });

  it('builds custom font URL when brand specifies font', () => {
    const url = getFontUrl('standard', { fontHeading: 'Roboto' });
    expect(url).toContain('Roboto');
  });
});
