import type { StyleMode, ResolvedBrand, I18nConfig } from '@/engine/types';

// ─── CSS Root Contracts ───────────────────────────────────────────────────────

/** Base CSS :root token blocks per mode — these are merged with user brand overrides */
export const MODE_CSS_ROOTS: Record<StyleMode, Record<string, string>> = {
  standard: {
    '--color-bg': '#ffffff',
    '--color-surface': '#f8f9fa',
    '--color-primary': '#0f172a',
    '--color-accent': '#3b82f6',
    '--color-text': '#1e293b',
    '--color-muted': '#64748b',
    '--font-heading': "'Inter', sans-serif",
    '--font-body': "'Inter', sans-serif",
    '--radius': '8px',
    '--section-padding': '6rem 1.5rem',
    '--anim-duration': '0.6s',
    '--anim-ease': 'cubic-bezier(0.16, 1, 0.3, 1)',
    '--max-width': '1200px',
  },
  cinematic: {
    '--color-bg': '#0a0a0a',
    '--color-surface': '#111111',
    '--color-primary': '#ffffff',
    '--color-accent': '#d4af37',
    '--color-text': '#e2e8f0',
    '--color-muted': '#94a3b8',
    '--font-heading': "'Playfair Display', serif",
    '--font-body': "'Inter', sans-serif",
    '--grain-opacity': '0.04',
    '--orb-color-1': 'rgba(212,175,55,0.15)',
    '--orb-color-2': 'rgba(139,92,246,0.12)',
    '--radius': '4px',
    '--section-padding': '8rem 2rem',
    '--anim-duration': '1.2s',
    '--anim-ease': 'cubic-bezier(0.075, 0.82, 0.165, 1)',
    '--max-width': '1200px',
  },
  'neo-brutalist': {
    '--color-bg': '#f5f0e8',
    '--color-surface': '#ffffff',
    '--color-primary': '#000000',
    '--color-accent': '#ff3c00',
    '--color-text': '#000000',
    '--color-muted': '#444444',
    '--font-heading': "'Space Grotesk', monospace",
    '--font-body': "'Space Grotesk', monospace",
    '--border': '3px solid #000000',
    '--shadow': '6px 6px 0px #000000',
    '--radius': '0px',
    '--section-padding': '5rem 1.5rem',
    '--max-width': '1100px',
  },
};

// ─── Font Pairings per Mode ───────────────────────────────────────────────────

export const MODE_FONT_PAIRINGS: Record<StyleMode, { heading: string; body: string; googleFontsUrl: string }> = {
  standard: {
    heading: 'Inter',
    body: 'Inter',
    googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
  },
  cinematic: {
    heading: 'Playfair Display',
    body: 'Inter',
    googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,400&family=Inter:wght@300;400;500&display=swap',
  },
  'neo-brutalist': {
    heading: 'Space Grotesk',
    body: 'Space Grotesk',
    googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap',
  },
};

// ─── Animation Slot Availability ─────────────────────────────────────────────

/** Which modes support GSAP animation slots */
export const MODE_SUPPORTS_GSAP: Record<StyleMode, boolean> = {
  standard: true,
  cinematic: true,
  'neo-brutalist': false,  // CSS-only
};

/** Max GSAP modules per mode */
export const MODE_MAX_GSAP_MODULES: Record<StyleMode, number> = {
  standard: 1,        // hero slot only
  cinematic: 3,       // hero + body + ambient
  'neo-brutalist': 0, // no GSAP
};

// ─── buildCssRoot ─────────────────────────────────────────────────────────────

/**
 * Build a complete CSS :root { } block string, merging base mode tokens
 * with user brand overrides (Brand Assets signal C takes priority).
 * When a non-Latin locale is active, prepends the script font to the
 * --font-heading and --font-body stacks so text renders correctly.
 */
export function buildCssRoot(mode: StyleMode, brand: ResolvedBrand, i18n?: I18nConfig): string {
  const tokens = { ...MODE_CSS_ROOTS[mode] };

  // Apply brand overrides
  if (brand.primaryColor) {
    tokens['--color-accent'] = brand.primaryColor;
  }
  if (brand.fontHeading) {
    tokens['--font-heading'] = `'${brand.fontHeading}', sans-serif`;
  }
  if (brand.fontBody) {
    tokens['--font-body'] = `'${brand.fontBody}', sans-serif`;
  }

  // Prepend script-specific font for non-Latin locales
  if (i18n?.scriptFont) {
    tokens['--font-heading'] = buildScriptFontStack(tokens['--font-heading'], i18n.scriptFont);
    tokens['--font-body'] = buildScriptFontStack(tokens['--font-body'], i18n.scriptFont);
  }

  const declarations = Object.entries(tokens)
    .map(([prop, val]) => `  ${prop}: ${val};`)
    .join('\n');

  return `:root {\n${declarations}\n}`;
}

/**
 * Get the Google Fonts URL for a mode, optionally substituting custom fonts
 * if brand assets specify them. Appends a script-specific fallback font when
 * the locale requires a non-Latin script (Arabic, Devanagari, CJK, etc.).
 */
export function getFontUrl(mode: StyleMode, brand: ResolvedBrand, i18n?: I18nConfig): string {
  const fonts: string[] = [];

  if (!brand.fontHeading && !brand.fontBody) {
    // Use mode default — parse existing URL params to append script font cleanly
    const base = MODE_FONT_PAIRINGS[mode].googleFontsUrl;
    if (!i18n?.scriptFontParam) return base;
    // Append script font to the existing URL
    return `${base.replace(/&display=swap$/, '')}&family=${i18n.scriptFontParam}&display=swap`;
  }

  const heading = brand.fontHeading ?? MODE_FONT_PAIRINGS[mode].heading;
  const body = brand.fontBody ?? MODE_FONT_PAIRINGS[mode].body;
  const headingParam = heading.replace(/ /g, '+');
  const bodyParam = body.replace(/ /g, '+');

  if (heading === body) {
    fonts.push(`family=${headingParam}:wght@400;600;700`);
  } else {
    fonts.push(`family=${headingParam}:wght@700`);
    fonts.push(`family=${bodyParam}:wght@400;500`);
  }

  // Append script-specific font for non-Latin locales
  if (i18n?.scriptFontParam) {
    fonts.push(`family=${i18n.scriptFontParam}`);
  }

  return `https://fonts.googleapis.com/css2?${fonts.join('&')}&display=swap`;
}

/**
 * Build CSS font-family stacks that include the script font as a fallback.
 * Called by buildCssRoot when a non-Latin locale is active.
 */
export function buildScriptFontStack(baseFontCss: string, scriptFont: string): string {
  // e.g. "'Inter', sans-serif" → "'Noto Sans Arabic', 'Inter', sans-serif"
  return baseFontCss.replace(/^(["'][^"']+["'])/, `'${scriptFont}', $1`);
}
