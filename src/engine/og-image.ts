import type { DesignSpec } from '@/engine/types';

// ─── OG Image Generator ───────────────────────────────────────────────────────
// Generates a branded 1200×630 SVG suitable for og:image / twitter:image.
// The SVG can be served directly or converted to PNG via Vercel OG / sharp.

/** Lighten a hex colour by mixing with white */
function lightenHex(hex: string, amount: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const lr = Math.round(r + (255 - r) * amount);
  const lg = Math.round(g + (255 - g) * amount);
  const lb = Math.round(b + (255 - b) * amount);
  return `rgb(${lr},${lg},${lb})`;
}

/** Clamp text to max characters with ellipsis */
function clamp(text: string, max: number): string {
  return text.length > max ? text.slice(0, max - 1) + '…' : text;
}

/** Escape characters that would break SVG attribute values */
function svgEscape(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generate a 1200×630 SVG og:image for the given DesignSpec.
 * Returns the SVG markup as a string.
 */
export function generateOgImageSvg(spec: DesignSpec): string {
  const ctx = spec.inputBundle.businessContext;
  const brand = spec.inputBundle.resolvedBrand;
  const mode = spec.mode;

  const businessName = svgEscape(clamp(ctx.name ?? 'Business', 40));
  const tagline = svgEscape(clamp(ctx.description ?? `Professional ${ctx.type ?? 'business'} services`, 80));
  const businessType = svgEscape(ctx.type ?? '');

  // Colour palette per mode
  let accent: string;
  let textColor: string;
  let subtextColor: string;
  let gradientFrom: string;
  let gradientTo: string;

  if (mode === 'cinematic') {
    accent = brand.primaryColor ?? '#c9a84c';
    textColor = '#f5f5f5';
    subtextColor = '#9ca3af';
    gradientFrom = '#1a1a2e';
    gradientTo = '#0a0a0a';
  } else if (mode === 'neo-brutalist') {
    accent = brand.primaryColor ?? '#ef4444';
    textColor = '#000000';
    subtextColor = '#374151';
    gradientFrom = '#f5f0e8';
    gradientTo = '#e8e0d0';
  } else {
    accent = brand.primaryColor ?? '#3b82f6';
    textColor = '#0f172a';
    subtextColor = '#475569';
    gradientFrom = '#f8fafc';
    gradientTo = '#e2e8f0';
  }

  const accentLight = lightenHex(accent.startsWith('#') ? accent : '#3b82f6', 0.85);
  const headingFont = spec.fontPairing.heading;
  const bodyFont = spec.fontPairing.body;

  // Left accent bar width
  const accentBarWidth = mode === 'neo-brutalist' ? 12 : 6;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${gradientFrom};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${gradientTo};stop-opacity:1" />
    </linearGradient>
    <linearGradient id="accent-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:${accent};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${lightenHex(accent.startsWith('#') ? accent : '#3b82f6', 0.3)};stop-opacity:1" />
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="url(#bg-grad)" />

  <!-- Decorative circle (top right) -->
  <circle cx="1100" cy="80" r="200" fill="${accentLight}" opacity="0.3" />
  <circle cx="1050" cy="550" r="120" fill="${accentLight}" opacity="0.15" />

  <!-- Left accent bar -->
  <rect x="80" y="80" width="${accentBarWidth}" height="470" fill="url(#accent-grad)" rx="${accentBarWidth / 2}" />

  <!-- Business type badge -->
  <rect x="110" y="80" width="${businessType.length * 10 + 32}" height="36" rx="18" fill="${accent}" opacity="0.15" />
  <text x="126" y="103" font-family="${bodyFont}, system-ui, sans-serif" font-size="16" font-weight="600" fill="${accent}" text-anchor="start">${businessType.toUpperCase()}</text>

  <!-- Business name -->
  <text x="110" y="200" font-family="${headingFont}, Georgia, serif" font-size="72" font-weight="700" fill="${textColor}" text-anchor="start" dominant-baseline="auto">${businessName}</text>

  <!-- Tagline -->
  <text x="110" y="280" font-family="${bodyFont}, system-ui, sans-serif" font-size="28" font-weight="400" fill="${subtextColor}" text-anchor="start">${tagline}</text>

  <!-- Divider line -->
  <line x1="110" y1="330" x2="700" y2="330" stroke="${accent}" stroke-width="2" opacity="0.4" />

  <!-- CTA label -->
  <text x="110" y="390" font-family="${bodyFont}, system-ui, sans-serif" font-size="22" font-weight="600" fill="${accent}" text-anchor="start">Get Started Today →</text>

  <!-- Bottom brand strip -->
  <rect x="0" y="580" width="1200" height="50" fill="${accent}" opacity="0.08" />
  <text x="110" y="612" font-family="${bodyFont}, system-ui, sans-serif" font-size="18" font-weight="500" fill="${subtextColor}" text-anchor="start">${businessName}</text>
</svg>`;

  return svg;
}

/**
 * Convert an SVG string to a base64 data URL usable in og:image meta tags.
 * Note: most social crawlers do NOT support data: URLs — prefer uploading to Blob storage.
 */
export function svgToDataUrl(svg: string): string {
  const encoded = Buffer.from(svg).toString('base64');
  return `data:image/svg+xml;base64,${encoded}`;
}

/**
 * Inject or replace the og:image (and twitter:image) meta tags in the HTML.
 * Call this after uploading the SVG to get a real URL.
 */
export function injectOgImage(html: string, imageUrl: string): string {
  if (!imageUrl) return html;

  let result = html;
  const ogTag = `<meta property="og:image" content="${imageUrl}" />`;
  const twitterTag = `<meta name="twitter:image" content="${imageUrl}" />`;

  // Replace existing og:image if present
  if (result.includes('property="og:image"')) {
    result = result.replace(
      /<meta\s+property="og:image"[^>]*\/>/gi,
      ogTag,
    );
  } else {
    result = result.replace('</head>', `  ${ogTag}\n</head>`);
  }

  // Replace existing twitter:image if present
  if (result.includes('name="twitter:image"')) {
    result = result.replace(
      /<meta\s+name="twitter:image"[^>]*\/>/gi,
      twitterTag,
    );
  } else {
    result = result.replace('</head>', `  ${twitterTag}\n</head>`);
  }

  return result;
}
