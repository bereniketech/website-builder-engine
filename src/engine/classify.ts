import {
  VIBE_MODE_MAP,
  BUSINESS_DEFAULTS,
  type RawInputs,
  type InputBundle,
  type Signal,
  type StyleMode,
  type ResolvedBrand,
  type BusinessContext,
} from '@/engine/types';
import { resolveI18nConfig } from '@/engine/i18n';

/**
 * Classify raw user inputs into typed signals and resolve an InputBundle.
 * Priority: Brand Assets (C) > Screenshot (A) > Vibe Words (E) > URL (B) > Business Type defaults
 */
export function classify(raw: RawInputs): InputBundle {
  const signals: Signal[] = [];
  const conflictLog: string[] = [];

  // A — Visual signal
  if (raw.screenshot) {
    signals.push({ type: 'A', value: raw.screenshot, confidence: 0.9, source: 'screenshot upload' });
  }

  // B — Research signal
  if (raw.url) {
    try {
      const parsed = new URL(raw.url);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        conflictLog.push(`URL "${raw.url}" has invalid protocol — ignored`);
      } else {
        signals.push({ type: 'B', value: raw.url, confidence: 0.7, source: 'URL reference' });
      }
    } catch {
      conflictLog.push(`URL "${raw.url}" is invalid — ignored`);
    }
  }

  // C — Brand Assets signal (highest priority for color/font)
  const brandSignals: string[] = [];
  if (raw.logoFile) brandSignals.push(`logo:${raw.logoFile}`);
  if (raw.hexColor) brandSignals.push(`color:${raw.hexColor}`);
  if (raw.fontName) brandSignals.push(`font:${raw.fontName}`);
  if (brandSignals.length > 0) {
    signals.push({ type: 'C', value: brandSignals, confidence: 1.0, source: 'brand assets' });
  }

  // D — Motion signal
  if (raw.videoUrl) {
    signals.push({ type: 'D', value: raw.videoUrl, confidence: 0.6, source: 'video reference' });
  }

  // E — Semantic signal
  const semanticValues: string[] = [];
  if (raw.vibeWords && raw.vibeWords.length > 0) semanticValues.push(...raw.vibeWords);
  if (raw.textDescription) semanticValues.push(raw.textDescription);
  if (raw.businessType) semanticValues.push(`business:${raw.businessType}`);
  if (semanticValues.length > 0) {
    signals.push({ type: 'E', value: semanticValues, confidence: 0.8, source: 'semantic input' });
  }

  // Resolve style mode from vibe words (E), with default fallback
  const styleMode = resolveStyleMode(raw.vibeWords ?? [], conflictLog);

  // Resolve brand — C > A > E priority
  const resolvedBrand = resolveBrand(raw, signals, conflictLog);

  // Resolve business context
  const businessContext = resolveBusinessContext(raw);

  return {
    signals,
    styleMode,
    conflictLog,
    rawInputs: raw,
    resolvedBrand,
    businessContext,
    i18n: resolveI18nConfig(raw.locale),
  };
}

/** Resolve style mode from vibe words. Logs conflicts if words map to multiple modes. */
function resolveStyleMode(vibeWords: string[], conflictLog: string[]): StyleMode {
  const modes = new Set<StyleMode>();

  for (const word of vibeWords) {
    const mapped = VIBE_MODE_MAP[word.toLowerCase().replace(/[- ]/g, '_')];
    if (mapped) modes.add(mapped);
  }

  if (modes.size === 0) return 'standard'; // default
  if (modes.size === 1) return Array.from(modes)[0];

  // Conflict: multiple modes — log and pick first by priority: cinematic > neo-brutalist > standard
  conflictLog.push(`Vibe words map to multiple modes (${Array.from(modes).join(', ')}) — picked: ${Array.from(modes)[0]}`);
  if (modes.has('cinematic')) return 'cinematic';
  if (modes.has('neo-brutalist')) return 'neo-brutalist';
  return 'standard';
}

/** Resolve brand colors/fonts by priority: C (brand assets) > A (screenshot) > E (vibe) */
function resolveBrand(raw: RawInputs, signals: Signal[], conflictLog: string[]): ResolvedBrand {
  const brand: ResolvedBrand = {};

  // C signal takes highest priority
  const hasC = signals.some(s => s.type === 'C');
  if (hasC) {
    if (raw.hexColor) brand.primaryColor = raw.hexColor;
    if (raw.fontName) brand.fontHeading = raw.fontName;
    if (raw.logoFile) brand.logoUrl = raw.logoFile;
    if (raw.hexColor && signals.some(s => s.type === 'A')) {
      conflictLog.push('Brand color from assets (C) overrides screenshot-derived color (A)');
    }
  }

  return brand;
}

/** Build business context from raw inputs */
function resolveBusinessContext(raw: RawInputs): BusinessContext {
  return {
    type: raw.businessType ?? 'default',
    name: raw.businessName,
    description: raw.textDescription,
  };
}

/** Get business copy defaults for a given type, falling back to 'default' */
export function getBusinessDefaults(businessType: string) {
  return BUSINESS_DEFAULTS[businessType.toLowerCase()] ?? BUSINESS_DEFAULTS['default'];
}
